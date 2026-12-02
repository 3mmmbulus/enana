# Windows 10/11 adapter, run by enana's private PortableGit runtime.
win_bridge() {
  local action=$1 value=${2:-}
  MSYS2_ARG_CONV_EXCL='*' powershell.exe -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "$(cygpath -w "$H/windows/platform.ps1")" -Action "$action" -HomeDir "$(cygpath -w "$H")" -Value "$value" | tr -d '\r'
  return "${PIPESTATUS[0]}"
}
windows_node() {
  # Do not let MSYS rewrite semantic strings (notably the POSIX prefix in the
  # config rewriter). Convert only arguments known to be filesystem paths.
  local cmd=$1; shift
  local -a args
  case $cmd in
    state|control|regex-map|rules) args=("$(cygpath -m "$1")" "${@:2}") ;;
    paths) args=("$(cygpath -m "$1")" "$2" "$3") ;;
    import) args=("$(cygpath -m "$1")" "$(cygpath -m "$2")" "${@:3}") ;;
    *) args=("$@") ;;
  esac
  MSYS2_ARG_CONV_EXCL='*' "$H/runtime/node/node.exe" "$(cygpath -m "$H/windows/helper.js")" "$cmd" "${args[@]}"
}
windows_worker_alive() { local s; s=$(windows_node state "$H"); case $s in '1 '*) return 0 ;; *) return 1 ;; esac; }
windows_control() { windows_node control "$H" "$1"; }
os_detect() {
  OS=Windows; MACOS=0; MACOS_MAJOR=0; ARCH=${ENANA_WINDOWS_ARCH:-amd64}; CHIP=$ARCH; BREW=''; IS_ADMIN=$(win_bridge admin)
}
os_system_service_info() { local s; s=$(windows_node state "$H"); read -r SVC_LOADED SVC_RUNNING SVC_PID <<< "$s"; }
os_system_service_loaded() { windows_worker_alive; }
os_system_service_running() { os_system_service_info; [ "${SVC_RUNNING:-0}" = 1 ]; }
os_system_service_pid() { os_system_service_info; printf '%s' "${SVC_PID:-}"; }
os_system_service_start() { os_aux_load || return 1; windows_control start; }
os_system_service_restart() { os_aux_load || return 1; windows_control restart; }
# 完整重启辅助服务 (worker.js), 不是只重启 sing-box。卡住的 api.sh 往往是 usr\bin\bash.exe,
# 父进程已经退出后, 只向 worker 发 restart 清不掉它。enana restart 走这里。
os_helper_restart() {
  local pid i=0
  windows_control shutdown || true
  if windows_worker_alive; then
    pid=$(sed -n 's/.*"pid":[[:space:]]*\([0-9][0-9]*\).*/\1/p' "$H/runtime/service.json" | head -n 1)
    case $pid in
      ''|*[!0-9]*) ;;
      *) MSYS2_ARG_CONV_EXCL='*' taskkill.exe /PID "$pid" /T /F >/dev/null 2>&1 || true ;;
    esac
    win_bridge worker-stop || true
    sleep 0.5
  fi
  win_bridge reap-bash || true
  win_bridge worker-start || return 1
  while [ "$i" -lt 60 ]; do windows_worker_alive && return 0; i=$((i + 1)); sleep 0.25; done
  return 1
}
os_system_service_stop() { windows_control stop; }
os_service_info() {
  local s; s=$(win_bridge tun-info)
  case $s in '1 1 '*) read -r SVC_LOADED SVC_RUNNING SVC_PID <<< "$s" ;; *) os_system_service_info ;; esac
}
os_service_loaded() { os_service_info; [ "${SVC_LOADED:-0}" = 1 ]; }
os_service_running() { os_service_info; [ "${SVC_RUNNING:-0}" = 1 ]; }
os_service_pid() { os_service_info; printf '%s' "${SVC_PID:-}"; }
os_service_start() {
  type core_mark_start >/dev/null 2>&1 && core_mark_start
  if enhanced_configured; then enhanced_start
  else enhanced_stop || return 1; os_system_service_start; fi
}
os_service_restart() { type core_mark_start >/dev/null 2>&1 && core_mark_start; if enhanced_configured || enhanced_loaded; then os_service_start; else os_system_service_restart; fi; }
os_service_stop() { enhanced_stop || return 1; os_system_service_stop; }
os_write_plists() { local out; out=$(win_bridge task-register) || return 2; [ "$out" = unchanged ] && return 0; return 1; }
os_aux_load() {
  windows_worker_alive && return 0
  win_bridge worker-start || return 1
  local i=0; while [ "$i" -lt 40 ]; do windows_worker_alive && return 0; i=$((i+1)); sleep 0.25; done
  return 1
}
os_aux_unload() { windows_control shutdown || return 1; win_bridge worker-remove; }
os_sysproxy_ok() { win_bridge sysproxy-ok >/dev/null; }
os_sysproxy_mine() { os_sysproxy_ok; }
os_sysproxy_cached() { os_sysproxy_ok; }
os_sysproxy_foreign() { win_bridge sysproxy-foreign; }
os_sysproxy_backup() { :; } # The native setter captures all WinINet/PAC values transactionally.
os_sysproxy_services() { printf '%s\n' Windows-user; }
os_sysproxy_set() { case $1 in on|off) win_bridge "sysproxy-$1" ;; *) return 1 ;; esac; }
# Windows 的用户级系统代理 (WinINet) 不需要管理员权限; 与 macOS 同名同约定: 不向标准输出打印, 结果记在 SYSPROXY_METHOD / SYSPROXY_ERR。
os_sysproxy_apply() { # on|off [force]
  local want=$1 out
  SYSPROXY_METHOD=''; SYSPROXY_ERR=''
  case $want in on|off) ;; *) SYSPROXY_ERR=invalid; return 1 ;; esac
  if [ "${2:-}" != force ]; then
    if [ "$want" = on ] && os_sysproxy_ok; then SYSPROXY_METHOD=already; return 0; fi
    if [ "$want" = off ] && ! os_sysproxy_ok; then SYSPROXY_METHOD=already; return 0; fi
  fi
  if out=$(win_bridge "sysproxy-$want" 2>&1); then SYSPROXY_METHOD=user; return 0; fi
  case $out in *"machine policy"*) SYSPROXY_ERR=machine-policy ;; *) SYSPROXY_ERR=failed ;; esac
  return 1
}
os_sysproxy_uninstall() { win_bridge sysproxy-off; }
os_birth_time() { # GNU stat 不知道创建时间时 %W 输出 0 而且退出码也是 0: 当成「不知道」, 退回修改时间
  local t; t=$(stat -c %W "$1" 2>/dev/null); case $t in ''|0|*[!0-9]*) t=$(stat -c %Y "$1" 2>/dev/null) ;; esac
  case $t in ''|*[!0-9]*) t=0 ;; esac; printf '%s\n' "$t"
}
os_date_at() { date -d "@$1" "+%F %T"; }
os_stop_owned_jobs() { :; } # Native CLI releases this installation's runtime after Bash exits.
os_open() { win_bridge open "$1"; }
os_date_minus_days() { date -d "$1 days ago" +%F; }
os_date_minus_hours() { date -d "$1 hours ago" '+%F %T'; }
os_legacy_cleanup() { :; }
shortcut_path() { [ -f "$H/bin/enana.cmd" ] && printf '%s' "$H/bin/enana.cmd"; }
shortcut_install() { [ -f "$H/bin/enana.cmd" ] || return 1; SHORTCUT="$H/bin/enana.cmd"; SHORTCUT_RC=''; }
shortcut_remove() { win_bridge shortcut-remove; }
# PortableGit supplies GNU tools. Keep BSD call sites compatible, scoped to this adapter.
sed() { if [ "${1:-}" = -i ] && [ "${2:-x}" = '' ]; then shift 2; command sed -i "$@"; else command sed "$@"; fi; }
stat() {
  if [ "${1:-}" = -f ]; then
    local fmt=$2; shift 2; fmt=${fmt//%N/%n}; fmt=${fmt//%z/%s}; fmt=${fmt//%m/%Y}; fmt=${fmt//%u/%u}
    command stat -c "$fmt" "$@"
  else command stat "$@"; fi
}
nc() { [ "${1:-}" = -z ] && [ "${2:-}" = 127.0.0.1 ] || return 1; windows_node probe "$2" "$3"; }
shasum() { [ "${1:-}" = -a ] && [ "${2:-}" = 256 ] || return 1; shift 2; command sha256sum "$@"; }
