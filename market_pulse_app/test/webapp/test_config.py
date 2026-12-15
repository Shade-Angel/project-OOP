from webapp.core import config


def test_base_dir():
    assert config.BASE_DIR.name == "market_pulse_app"


def test_env_example():
    assert (config.BASE_DIR / ".env.example").exists
