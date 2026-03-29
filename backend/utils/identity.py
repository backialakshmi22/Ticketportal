
def parse_identity(identity_str):
    if not identity_str:
        return {}
    parts = identity_str.split("|")
    if len(parts) == 3:
        return {"id": int(parts[0]), "role": parts[1], "type": parts[2]}
    elif len(parts) == 2:
        return {"id": int(parts[0]), "type": parts[1]}
    return {}
