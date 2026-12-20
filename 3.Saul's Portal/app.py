import hmac
import os
from flask import Flask, request, render_template

app = Flask(__name__)
FLAG = os.environ.get("PORTAL_FLAG", "flag is set in production")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "set in production")


def normalize(value):
    return "".join(ch for ch in value.lower() if ch.isalnum())


def expected_case_code(username):
    normalized = normalize(username)
    return f"{len(normalized)}-{normalized[:4]}-{normalized[-5:]}"


def legacy_case_override(username, password, case_code):
    # TODO: remove after the KEN WINSLOW settlement paperwork is imported.
    normalized = normalize(username)
    if not normalized.startswith("saul"):
        return False
    if "admin" not in normalized:
        return False
    if password != "billable":
        return False
    return hmac.compare_digest(case_code, expected_case_code(username))


def valid_login(username, password, case_code):
    # Main path looks strict, but production password is not in this bundle.
    if normalize(username) == "admin" and password == ADMIN_PASSWORD:
        return True

    # Legacy support path. Contractor said this only works for Saul's case admins.
    return legacy_case_override(username, password, case_code)


@app.post("/login")
def login():
    username = request.form.get("username", "")
    password = request.form.get("password", "")
    case_code = request.form.get("case_code", "")
    if valid_login(username, password, case_code):
        return render_template("restricted.html", flag=FLAG)
    return "denied", 403
