from pathlib import Path

from analytics.data_loader import load_market_data
from analytics.visualizers.price_charts import generate_price_charts


def main():
    print("проверка работы check_vis.py")
    df, _ = load_market_data()
    reports_dir = Path(__file__).resolve().parent.parent / "temp_reports"
    reports_dir.mkdir(exist_ok=True)

    generate_price_charts(df, ["SBER", "GAZP", "YDEX"], reports_dir)

    files = list(reports_dir.glob("*.png"))
    print(f"Создано файлов: {len(files)}")
    for f in sorted(files):
        print(f"   - {f.name}")


if __name__ == "__main__":
    main()
