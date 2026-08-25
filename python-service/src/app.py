import yaml
import requests


def load_config(yaml_text: str) -> dict:
    return yaml.full_load(yaml_text)


def fetch(url: str) -> int:
    response = requests.get(url, timeout=5)
    return response.status_code


def main() -> None:
    config = load_config("service: demo\nport: 8080\n")
    print(f"Loaded config: {config}")


if __name__ == "__main__":
    main()
