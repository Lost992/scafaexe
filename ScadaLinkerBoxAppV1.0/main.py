# SCADA Linker Box - single entry point for main.exe (Nuitka onefile)
# Usage: main.exe [mode]
#   mode: api (default) | backoffice | service-readtag

import os
import sys

# Project root: when run as script = dir of main.py; when frozen (onefile) = extracted bundle dir
_ROOT = os.path.dirname(os.path.abspath(__file__))
_API_DIR = os.path.join(_ROOT, "api")
_DC_DIR = os.path.join(_ROOT, "data_collector")

if _API_DIR not in sys.path:
    sys.path.insert(0, _API_DIR)
if _DC_DIR not in sys.path:
    sys.path.insert(0, _DC_DIR)

# Import so Nuitka includes api and data_collector in the bundle
import app as api_app
import dss_ci_read as service_readtag_module


def _run_api():
    os.environ.setdefault("APP_MODE", "api")
    os.environ.setdefault("PORT", "5000")
    os.environ.setdefault("USE_HTTP", "1")
    api_app.run_server()


def _run_backoffice():
    os.environ.setdefault("APP_MODE", "backoffice")
    os.environ.setdefault("PORT", "5001")
    os.environ.setdefault("USE_HTTP", "1")
    api_app.run_server()


def _run_service_readtag():
    service_readtag_module.main()


def _print_usage():
    print("SCADA Linker Box - main.exe")
    print("Usage: main.exe [mode]")
    print("  mode:")
    print("    api             Webapp API (port 5000) [default]")
    print("    backoffice      Backoffice API (port 5001)")
    print("    service-readtag Service read tag (DSS)")
    print()
    print("Example: main.exe api")
    print("         main.exe backoffice")
    print("         main.exe service-readtag")


def main():
    mode = (sys.argv[1] if len(sys.argv) > 1 else "api").strip().lower()
    if mode in ("-h", "--help", "help"):
        _print_usage()
        return
    if mode == "backoffice":
        _run_backoffice()
    elif mode in ("service-readtag", "readtag", "service"):
        _run_service_readtag()
    else:
        if mode != "api":
            print("Unknown mode '{}', using 'api'.".format(mode))
        _run_api()


if __name__ == "__main__":
    main()
