"""
build_web_data.py — InclusiFin Data Pipeline
=============================================
Reads raw CSVs from ../data/raw/, enriches with region/income-group metadata,
disambiguates Congo entries, and exports JSON artifacts to ../src/data/.

Usage:
    python pipeline/build_web_data.py
"""

import json
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
ROOT = Path(__file__).resolve().parent.parent  # Hackathon/
RAW_DIR = ROOT / "data" / "raw"
OUT_DIR = ROOT / "src" / "data"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Latest-year panel fields → CountryRecord JSON keys
PANEL_INDICATOR_MAP = {
    "gdp_per_capita_usd": "gdpPerCapitaUsd",
    "mobile_subs_per100": "mobileSubscriptionsPer100",
    "internet_users_pct": "internetUsersPct",
    "loans_pct_gdp": "domesticCreditGdpPct",
    "urban_pop_pct": "urbanPopulationPct",
    "literacy_adult_pct": "adultLiteracyPct",
    "co2_per_capita": "co2PerCapita",
    "renewable_energy_pct": "renewableEnergyShare",
    "ndgain_imf_adapted_readiness_score": "ndGainReadiness",
    "inform_climate_driven_inform_risk_indicator": "informClimateRisk",
}

# Features used to train the GB sensitivity model (panel column names)
SIM_FEATURE_COLS = [
    "mobile_subs_per100",
    "internet_users_pct",
    "loans_pct_gdp",
    "renewable_energy_pct",
    "gdp_per_capita_usd",
    "urban_pop_pct",
    "literacy_adult_pct",
    "co2_per_capita",
    "ndgain_imf_adapted_readiness_score",
    "inform_climate_driven_inform_risk_indicator",
    "unemployment_pct",
]

SIM_LEVER_COLS = [
    "mobile_subs_per100",
    "internet_users_pct",
    "loans_pct_gdp",
    "renewable_energy_pct",
]

SIM_META_KEYS = {
    "mobile_subs_per100": "mobile_subscriptions_per_100",
    "internet_users_pct": "internet_users_pct",
    "loans_pct_gdp": "domestic_credit_gdp_pct",
    "renewable_energy_pct": "renewable_energy_share",
}

IMPORTANCE_META_KEYS = {
    "gdp_per_capita_usd": "gdp_per_capita_usd",
    "mobile_subs_per100": "mobile_subscriptions_per_100",
    "internet_users_pct": "internet_users_pct",
    "loans_pct_gdp": "domestic_credit_gdp_pct",
    "urban_pop_pct": "urban_population_pct",
    "ndgain_imf_adapted_readiness_score": "nd_gain_readiness",
    "renewable_energy_pct": "renewable_energy_share",
    "inform_climate_driven_inform_risk_indicator": "inform_climate_risk",
    "co2_per_capita": "co2_per_capita",
    "literacy_adult_pct": "adult_literacy_pct",
    "unemployment_pct": "unemployment_rate",
}

# ---------------------------------------------------------------------------
# World Bank region & income-group metadata (fallback lookup table)
# ---------------------------------------------------------------------------
# Comprehensive mapping for all 190 panel countries
REGION_MAP: dict[str, str] = {
    # Sub-Saharan Africa
    "AGO": "Sub-Saharan Africa", "BEN": "Sub-Saharan Africa", "BWA": "Sub-Saharan Africa",
    "BFA": "Sub-Saharan Africa", "BDI": "Sub-Saharan Africa", "CPV": "Sub-Saharan Africa",
    "CMR": "Sub-Saharan Africa", "CAF": "Sub-Saharan Africa", "TCD": "Sub-Saharan Africa",
    "COM": "Sub-Saharan Africa", "COG": "Sub-Saharan Africa", "COD": "Sub-Saharan Africa",
    "CIV": "Sub-Saharan Africa", "GNQ": "Sub-Saharan Africa", "ERI": "Sub-Saharan Africa",
    "SWZ": "Sub-Saharan Africa", "ETH": "Sub-Saharan Africa", "GAB": "Sub-Saharan Africa",
    "GMB": "Sub-Saharan Africa", "GHA": "Sub-Saharan Africa", "GIN": "Sub-Saharan Africa",
    "GNB": "Sub-Saharan Africa", "KEN": "Sub-Saharan Africa", "LSO": "Sub-Saharan Africa",
    "LBR": "Sub-Saharan Africa", "MDG": "Sub-Saharan Africa", "MWI": "Sub-Saharan Africa",
    "MLI": "Sub-Saharan Africa", "MRT": "Sub-Saharan Africa", "MUS": "Sub-Saharan Africa",
    "MOZ": "Sub-Saharan Africa", "NAM": "Sub-Saharan Africa", "NER": "Sub-Saharan Africa",
    "NGA": "Sub-Saharan Africa", "RWA": "Sub-Saharan Africa", "STP": "Sub-Saharan Africa",
    "SEN": "Sub-Saharan Africa", "SYC": "Sub-Saharan Africa", "SLE": "Sub-Saharan Africa",
    "ZAF": "Sub-Saharan Africa", "SSD": "Sub-Saharan Africa", "SDN": "Sub-Saharan Africa",
    "TZA": "Sub-Saharan Africa", "TGO": "Sub-Saharan Africa", "UGA": "Sub-Saharan Africa",
    "ZMB": "Sub-Saharan Africa", "ZWE": "Sub-Saharan Africa", "DJI": "Sub-Saharan Africa",
    # Middle East & North Africa
    "DZA": "Middle East & North Africa", "BHR": "Middle East & North Africa",
    "EGY": "Middle East & North Africa", "IRN": "Middle East & North Africa",
    "IRQ": "Middle East & North Africa", "ISR": "Middle East & North Africa",
    "JOR": "Middle East & North Africa", "KWT": "Middle East & North Africa",
    "LBN": "Middle East & North Africa", "LBY": "Middle East & North Africa",
    "MAR": "Middle East & North Africa", "OMN": "Middle East & North Africa",
    "PSE": "Middle East & North Africa", "QAT": "Middle East & North Africa",
    "SAU": "Middle East & North Africa", "TUN": "Middle East & North Africa",
    "ARE": "Middle East & North Africa", "YEM": "Middle East & North Africa",
    # South Asia
    "AFG": "South Asia", "BGD": "South Asia", "BTN": "South Asia",
    "IND": "South Asia", "MDV": "South Asia", "NPL": "South Asia",
    "PAK": "South Asia", "LKA": "South Asia",
    # East Asia & Pacific
    "AUS": "East Asia & Pacific", "BRN": "East Asia & Pacific", "KHM": "East Asia & Pacific",
    "CHN": "East Asia & Pacific", "FJI": "East Asia & Pacific", "IDN": "East Asia & Pacific",
    "JPN": "East Asia & Pacific", "KIR": "East Asia & Pacific", "KOR": "East Asia & Pacific",
    "LAO": "East Asia & Pacific", "MYS": "East Asia & Pacific", "MHL": "East Asia & Pacific",
    "FSM": "East Asia & Pacific", "MNG": "East Asia & Pacific", "MMR": "East Asia & Pacific",
    "NRU": "East Asia & Pacific", "NZL": "East Asia & Pacific", "PLW": "East Asia & Pacific",
    "PNG": "East Asia & Pacific", "PHL": "East Asia & Pacific", "WSM": "East Asia & Pacific",
    "SGP": "East Asia & Pacific", "SLB": "East Asia & Pacific", "THA": "East Asia & Pacific",
    "TLS": "East Asia & Pacific", "TON": "East Asia & Pacific", "TUV": "East Asia & Pacific",
    "VUT": "East Asia & Pacific", "VNM": "East Asia & Pacific",
    # Europe & Central Asia
    "ALB": "Europe & Central Asia", "AND": "Europe & Central Asia", "ARM": "Europe & Central Asia",
    "AUT": "Europe & Central Asia", "AZE": "Europe & Central Asia", "BLR": "Europe & Central Asia",
    "BEL": "Europe & Central Asia", "BIH": "Europe & Central Asia", "BGR": "Europe & Central Asia",
    "HRV": "Europe & Central Asia", "CYP": "Europe & Central Asia", "CZE": "Europe & Central Asia",
    "DNK": "Europe & Central Asia", "EST": "Europe & Central Asia", "FIN": "Europe & Central Asia",
    "FRA": "Europe & Central Asia", "GEO": "Europe & Central Asia", "DEU": "Europe & Central Asia",
    "GRC": "Europe & Central Asia", "HUN": "Europe & Central Asia", "ISL": "Europe & Central Asia",
    "IRL": "Europe & Central Asia", "ITA": "Europe & Central Asia", "KAZ": "Europe & Central Asia",
    "XKX": "Europe & Central Asia", "KGZ": "Europe & Central Asia", "LVA": "Europe & Central Asia",
    "LIE": "Europe & Central Asia", "LTU": "Europe & Central Asia", "LUX": "Europe & Central Asia",
    "MKD": "Europe & Central Asia", "MLT": "Europe & Central Asia", "MDA": "Europe & Central Asia",
    "MCO": "Europe & Central Asia", "MNE": "Europe & Central Asia", "NLD": "Europe & Central Asia",
    "NOR": "Europe & Central Asia", "POL": "Europe & Central Asia", "PRT": "Europe & Central Asia",
    "ROU": "Europe & Central Asia", "RUS": "Europe & Central Asia", "SMR": "Europe & Central Asia",
    "SRB": "Europe & Central Asia", "SVK": "Europe & Central Asia", "SVN": "Europe & Central Asia",
    "ESP": "Europe & Central Asia", "SWE": "Europe & Central Asia", "CHE": "Europe & Central Asia",
    "TJK": "Europe & Central Asia", "TUR": "Europe & Central Asia", "TKM": "Europe & Central Asia",
    "UKR": "Europe & Central Asia", "GBR": "Europe & Central Asia", "UZB": "Europe & Central Asia",
    # Latin America & Caribbean
    "ARG": "Latin America & Caribbean", "BHS": "Latin America & Caribbean",
    "BRB": "Latin America & Caribbean", "BLZ": "Latin America & Caribbean",
    "BOL": "Latin America & Caribbean", "BRA": "Latin America & Caribbean",
    "CHL": "Latin America & Caribbean", "COL": "Latin America & Caribbean",
    "CRI": "Latin America & Caribbean", "CUB": "Latin America & Caribbean",
    "DMA": "Latin America & Caribbean", "DOM": "Latin America & Caribbean",
    "ECU": "Latin America & Caribbean", "SLV": "Latin America & Caribbean",
    "GRD": "Latin America & Caribbean", "GTM": "Latin America & Caribbean",
    "GUY": "Latin America & Caribbean", "HTI": "Latin America & Caribbean",
    "HND": "Latin America & Caribbean", "JAM": "Latin America & Caribbean",
    "MEX": "Latin America & Caribbean", "NIC": "Latin America & Caribbean",
    "PAN": "Latin America & Caribbean", "PRY": "Latin America & Caribbean",
    "PER": "Latin America & Caribbean", "KNA": "Latin America & Caribbean",
    "LCA": "Latin America & Caribbean", "VCT": "Latin America & Caribbean",
    "SUR": "Latin America & Caribbean", "TTO": "Latin America & Caribbean",
    "URY": "Latin America & Caribbean", "VEN": "Latin America & Caribbean",
    # North America
    "CAN": "North America", "USA": "North America",
}

# West Africa sub-region tag
WEST_AFRICA = {
    "NGA", "GHA", "SEN", "CIV", "MLI", "BFA", "NER", "GIN", "BEN", "TGO",
    "SLE", "LBR", "MRT", "GMB", "GNB", "CPV",
}

# Income group fallback (World Bank FY2025 thresholds approximation)
INCOME_MAP: dict[str, str] = {
    # High income
    "AUS": "High income", "AUT": "High income", "BHR": "High income", "BEL": "High income",
    "BRN": "High income", "CAN": "High income", "CHL": "High income", "HRV": "High income",
    "CYP": "High income", "CZE": "High income", "DNK": "High income", "EST": "High income",
    "FIN": "High income", "FRA": "High income", "DEU": "High income", "GRC": "High income",
    "HUN": "High income", "ISL": "High income", "IRL": "High income", "ISR": "High income",
    "ITA": "High income", "JPN": "High income", "KOR": "High income", "KWT": "High income",
    "LVA": "High income", "LIE": "High income", "LTU": "High income", "LUX": "High income",
    "MLT": "High income", "MCO": "High income", "NLD": "High income", "NZL": "High income",
    "NOR": "High income", "OMN": "High income", "PLW": "High income", "PAN": "High income",
    "POL": "High income", "PRT": "High income", "QAT": "High income", "ROU": "High income",
    "SAU": "High income", "SGP": "High income", "SVK": "High income", "SVN": "High income",
    "ESP": "High income", "SWE": "High income", "CHE": "High income", "TTO": "High income",
    "ARE": "High income", "GBR": "High income", "USA": "High income", "URY": "High income",
    "AND": "High income", "SMR": "High income", "SYC": "High income", "BHS": "High income",
    "BRB": "High income", "GNQ": "High income", "KNA": "High income", "GUY": "High income",
    # Upper middle income
    "ALB": "Upper middle income", "ARG": "Upper middle income", "ARM": "Upper middle income",
    "AZE": "Upper middle income", "BLR": "Upper middle income", "BIH": "Upper middle income",
    "BWA": "Upper middle income", "BRA": "Upper middle income", "BGR": "Upper middle income",
    "CHN": "Upper middle income", "COL": "Upper middle income", "CRI": "Upper middle income",
    "CUB": "Upper middle income", "DMA": "Upper middle income", "DOM": "Upper middle income",
    "ECU": "Upper middle income", "FJI": "Upper middle income", "GAB": "Upper middle income",
    "GEO": "Upper middle income", "GRD": "Upper middle income", "GTM": "Upper middle income",
    "IDN": "Upper middle income", "IRN": "Upper middle income", "IRQ": "Upper middle income",
    "JAM": "Upper middle income", "JOR": "Upper middle income", "KAZ": "Upper middle income",
    "XKX": "Upper middle income", "LBN": "Upper middle income", "LBY": "Upper middle income",
    "MYS": "Upper middle income", "MDV": "Upper middle income", "MHL": "Upper middle income",
    "MUS": "Upper middle income", "MEX": "Upper middle income", "MNE": "Upper middle income",
    "MNG": "Upper middle income", "MKD": "Upper middle income", "NAM": "Upper middle income",
    "PRY": "Upper middle income", "PER": "Upper middle income", "RUS": "Upper middle income",
    "SRB": "Upper middle income", "ZAF": "Upper middle income", "LCA": "Upper middle income",
    "VCT": "Upper middle income", "SUR": "Upper middle income", "THA": "Upper middle income",
    "TUR": "Upper middle income", "TKM": "Upper middle income", "VEN": "Upper middle income",
    "EGY": "Upper middle income", "DZA": "Upper middle income", "TUN": "Upper middle income",
    "BLZ": "Upper middle income", "SWZ": "Upper middle income", "MAR": "Upper middle income",
    # Lower middle income
    "BGD": "Lower middle income", "BEN": "Lower middle income", "BTN": "Lower middle income",
    "BOL": "Lower middle income", "CMR": "Lower middle income", "CPV": "Lower middle income",
    "CIV": "Lower middle income", "DJI": "Lower middle income", "SLV": "Lower middle income",
    "GHA": "Lower middle income", "HND": "Lower middle income", "IND": "Lower middle income",
    "KEN": "Lower middle income", "KGZ": "Lower middle income", "LAO": "Lower middle income",
    "LSO": "Lower middle income", "MRT": "Lower middle income", "FSM": "Lower middle income",
    "MMR": "Lower middle income", "NIC": "Lower middle income", "NGA": "Lower middle income",
    "PAK": "Lower middle income", "PHL": "Lower middle income", "WSM": "Lower middle income",
    "STP": "Lower middle income", "SEN": "Lower middle income", "SLB": "Lower middle income",
    "LKA": "Lower middle income", "TZA": "Lower middle income", "TLS": "Lower middle income",
    "TON": "Lower middle income", "TUN": "Lower middle income", "UKR": "Lower middle income",
    "UZB": "Lower middle income", "VNM": "Lower middle income", "ZMB": "Lower middle income",
    "ZWE": "Lower middle income", "MDA": "Lower middle income", "TJK": "Lower middle income",
    "COM": "Lower middle income", "GIN": "Lower middle income", "HTI": "Lower middle income",
    "NPL": "Lower middle income", "PSE": "Lower middle income", "COG": "Lower middle income",
    # Low income
    "AFG": "Low income", "BFA": "Low income", "BDI": "Low income", "CAF": "Low income",
    "TCD": "Low income", "COD": "Low income", "ERI": "Low income", "ETH": "Low income",
    "GMB": "Low income", "GNB": "Low income", "LBR": "Low income", "MDG": "Low income",
    "MWI": "Low income", "MLI": "Low income", "MOZ": "Low income", "NER": "Low income",
    "RWA": "Low income", "SLE": "Low income", "SDN": "Low income", "SSD": "Low income",
    "UGA": "Low income", "YEM": "Low income", "KHM": "Low income",
    "NRU": "Low income",
}

# Congo disambiguation
CONGO_NAMES = {"COG": "Congo, Rep.", "COD": "Congo, Dem. Rep."}


def load_opportunity_gap(filepath: str | Path) -> pd.DataFrame:
    """Load an opportunity gap CSV and disambiguate Congo."""
    df = pd.read_csv(filepath)
    # Fix Congo names
    for iso3, name in CONGO_NAMES.items():
        mask = df["iso3"] == iso3
        df.loc[mask, "country"] = name
    return df


def income_from_gdp(gdp: float | None) -> str:
    """World Bank FY2025 GNI/GDP-per-capita style fallback tiers (USD)."""
    if gdp is None or (isinstance(gdp, float) and np.isnan(gdp)):
        return "Unclassified"
    if gdp >= 13845:
        return "High income"
    if gdp >= 4465:
        return "Upper middle income"
    if gdp >= 1135:
        return "Lower middle income"
    return "Low income"


def _safe_float(value) -> float | None:
    if value is None or (isinstance(value, float) and np.isnan(value)):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def load_panel() -> pd.DataFrame | None:
    """Load inclusifin_panel.csv if present."""
    path = RAW_DIR / "inclusifin_panel.csv"
    if not path.exists():
        print(f"  Warning: {path} not found — skipping panel enrichment.")
        return None
    df = pd.read_csv(path)
    # Prefer adapted readiness; fall back to social readiness if adapted is empty
    if "ndgain_imf_adapted_readiness_score" in df.columns:
        if "ndgain_readiness_score_social" in df.columns:
            df["ndgain_imf_adapted_readiness_score"] = df[
                "ndgain_imf_adapted_readiness_score"
            ].fillna(df["ndgain_readiness_score_social"])
    return df


def extract_latest_indicators(panel: pd.DataFrame) -> dict[str, dict]:
    """
    For each ISO-3, pull the most recent non-null value *per indicator*
    (so sparse series like renewable energy aren't dropped just because
    GDP exists for a newer year), plus a compact borrower/depositor series.
    """
    latest: dict[str, dict] = {}
    panel = panel.sort_values(["iso3", "year"])
    indicator_cols = [c for c in PANEL_INDICATOR_MAP if c in panel.columns]

    for iso3, group in panel.groupby("iso3"):
        record: dict = {"latestYear": int(group["year"].max())}

        for col, key in PANEL_INDICATOR_MAP.items():
            if col not in indicator_cols:
                continue
            series = group[["year", col]].dropna(subset=[col])
            if series.empty:
                continue
            val = _safe_float(series.iloc[-1][col])
            if val is None:
                continue
            if key in ("ndGainReadiness", "informClimateRisk"):
                record[key] = round(val, 4)
            else:
                record[key] = round(val, 2)

        # Compact borrower time series for future charts (Issue 4)
        ts = []
        for _, row in group.iterrows():
            b = _safe_float(row.get("borrowers_per1000"))
            d = _safe_float(row.get("depositors_per1000"))
            if b is None and d is None:
                continue
            point: dict = {"year": int(row["year"])}
            if b is not None:
                point["borrowersPer1000"] = round(b, 2)
            if d is not None:
                point["depositorsPer1000"] = round(d, 2)
            ts.append(point)
        if ts:
            record["timeSeries"] = ts

        latest[str(iso3)] = record
    return latest


def enrich_country(row: pd.Series, panel_by_iso: dict[str, dict]) -> dict:
    """Build an enriched country record from an opportunity_gap row + panel."""
    iso3 = row["iso3"]
    region = REGION_MAP.get(iso3, "Other")
    income = INCOME_MAP.get(iso3, "Unclassified")
    sub_region = "West Africa" if iso3 in WEST_AFRICA else None
    panel_fields = panel_by_iso.get(iso3, {})

    if income == "Unclassified":
        income = income_from_gdp(panel_fields.get("gdpPerCapitaUsd"))

    record = {
        "iso3": iso3,
        "country": row["country"],
        "region": region,
        "subRegion": sub_region,
        "incomeGroup": income,
        "borrower": {
            "actual": round(row["actual"], 2),
            "predicted": round(row["predicted"], 2),
            "gap": round(row["gap"], 2),
            "nYears": int(row["n_years"]),
        },
    }
    record.update(panel_fields)
    return record


def build_countries_json(panel_by_iso: dict[str, dict]) -> list[dict]:
    """Merge borrower & depositor gaps + panel indicators into country records."""
    borrowers = load_opportunity_gap(RAW_DIR / "opportunity_gap_borrowers.csv")
    depositors = load_opportunity_gap(RAW_DIR / "opportunity_gap_depositors.csv")

    countries: dict[str, dict] = {}

    for _, row in borrowers.iterrows():
        record = enrich_country(row, panel_by_iso)
        countries[record["iso3"]] = record

    for _, row in depositors.iterrows():
        iso3 = row["iso3"]
        dep_data = {
            "actual": round(row["actual"], 2),
            "predicted": round(row["predicted"], 2),
            "gap": round(row["gap"], 2),
            "nYears": int(row["n_years"]),
        }
        if iso3 in countries:
            countries[iso3]["depositor"] = dep_data
        else:
            region = REGION_MAP.get(iso3, "Other")
            income = INCOME_MAP.get(iso3, "Unclassified")
            sub_region = "West Africa" if iso3 in WEST_AFRICA else None
            name = CONGO_NAMES.get(iso3, row["country"])
            panel_fields = panel_by_iso.get(iso3, {})
            if income == "Unclassified":
                income = income_from_gdp(panel_fields.get("gdpPerCapitaUsd"))
            countries[iso3] = {
                "iso3": iso3,
                "country": name,
                "region": region,
                "subRegion": sub_region,
                "incomeGroup": income,
                "depositor": dep_data,
                **panel_fields,
            }

    return sorted(countries.values(), key=lambda c: c["iso3"])


def fit_simulator_from_panel(panel: pd.DataFrame) -> tuple[dict, dict, dict]:
    """
    Fit GradientBoosting on panel country-years to export:
    - featureImportances (normalized)
    - simulatorCoefficients (mean +1 unit marginal effects for levers)
    - normalizationBounds for green-score fields from latest non-null values
    """
    from sklearn.ensemble import GradientBoostingRegressor

    feature_cols = [c for c in SIM_FEATURE_COLS if c in panel.columns]
    work = panel[["iso3", "year", "borrowers_per1000", *feature_cols]].copy()
    work = work.dropna(subset=["borrowers_per1000"])
    # Require at least half the features present
    work = work.dropna(subset=feature_cols, thresh=max(3, len(feature_cols) // 2))
    # Median-impute remaining gaps so GB can train
    for col in feature_cols:
        work[col] = work[col].fillna(work[col].median())

    X = work[feature_cols]
    y = work["borrowers_per1000"]

    model = GradientBoostingRegressor(
        n_estimators=200,
        max_depth=3,
        learning_rate=0.08,
        random_state=42,
    )
    model.fit(X, y)

    raw_imp = model.feature_importances_
    imp_sum = float(raw_imp.sum()) or 1.0
    feature_importances = {
        IMPORTANCE_META_KEYS.get(col, col): round(float(w) / imp_sum, 4)
        for col, w in zip(feature_cols, raw_imp)
        if col in IMPORTANCE_META_KEYS
    }
    # Renormalize mapped importances to 1
    mapped_sum = sum(feature_importances.values()) or 1.0
    feature_importances = {
        k: round(v / mapped_sum, 4) for k, v in feature_importances.items()
    }

    # Mean marginal effect of +1 unit on each simulator lever
    X_base = X.copy()
    base_pred = model.predict(X_base)
    simulator_coefficients: dict[str, float] = {}
    for col in SIM_LEVER_COLS:
        if col not in feature_cols:
            continue
        X_bump = X_base.copy()
        X_bump[col] = X_bump[col] + 1.0
        bumped = model.predict(X_bump)
        coef = float(np.mean(bumped - base_pred))
        simulator_coefficients[SIM_META_KEYS[col]] = round(coef, 4)

    # Normalization bounds from observed panel distributions
    readiness = panel["ndgain_imf_adapted_readiness_score"].dropna() if "ndgain_imf_adapted_readiness_score" in panel else pd.Series(dtype=float)
    renewables = panel["renewable_energy_pct"].dropna() if "renewable_energy_pct" in panel else pd.Series(dtype=float)
    inform = panel["inform_climate_driven_inform_risk_indicator"].dropna() if "inform_climate_driven_inform_risk_indicator" in panel else pd.Series(dtype=float)
    co2 = panel["co2_per_capita"].dropna() if "co2_per_capita" in panel else pd.Series(dtype=float)

    # Use robust percentiles for CO2 (oil-state outliers can exceed 100 t)
    normalization_bounds = {
        "ndGainReadiness": {
            "min": round(float(readiness.min()), 4) if len(readiness) else 0,
            "max": round(float(readiness.max()), 4) if len(readiness) else 1,
        },
        "renewableEnergyShare": {
            "min": round(float(renewables.min()), 2) if len(renewables) else 0,
            "max": round(float(renewables.max()), 2) if len(renewables) else 100,
        },
        "informClimateRisk": {
            "min": round(float(inform.min()), 4) if len(inform) else 0,
            "max": round(float(inform.max()), 4) if len(inform) else 10,
        },
        "co2PerCapita": {
            "min": round(float(co2.min()), 2) if len(co2) else 0,
            "max": round(float(np.percentile(co2, 95)), 2) if len(co2) else 40,
        },
    }

    print(f"   GB trained on {len(work)} country-years, {len(feature_cols)} features")
    print(f"   Simulator coeffs: {simulator_coefficients}")

    return feature_importances, simulator_coefficients, normalization_bounds


def build_model_meta(
    countries: list[dict],
    panel: pd.DataFrame | None,
) -> dict:
    """Build model metadata JSON from results CSVs + panel-derived params."""
    meta: dict = {"targets": {}}

    for target, filename in [
        ("borrowers", "model_results_borrowers.csv"),
        ("depositors", "model_results_depositors.csv"),
    ]:
        filepath = RAW_DIR / filename
        if not filepath.exists():
            print(f"  Warning: {filepath} not found, skipping.")
            continue

        df = pd.read_csv(filepath, index_col=0)
        models = {}
        for model_name in df.index:
            models[model_name] = {
                "r2_country_holdout": round(float(df.loc[model_name, "R2_country_holdout"]), 4),
                "mae_country_holdout": round(float(df.loc[model_name, "MAE_units_country"]), 3),
                "r2_later_years": round(float(df.loc[model_name, "R2_later_years"]), 4),
                "mae_later_years": round(float(df.loc[model_name, "MAE_units_later"]), 3),
            }
        meta["targets"][target] = {
            "primary": target == "borrowers",
            "unit": "per 1,000 adults",
            "models": models,
        }

    # Defaults (used if panel training is unavailable)
    meta["featureImportances"] = {
        "gdp_per_capita_usd": 0.22,
        "mobile_subscriptions_per_100": 0.15,
        "internet_users_pct": 0.13,
        "domestic_credit_gdp_pct": 0.12,
        "urban_population_pct": 0.09,
        "nd_gain_readiness": 0.08,
        "renewable_energy_share": 0.06,
        "inform_climate_risk": 0.05,
        "co2_per_capita": 0.04,
        "adult_literacy_pct": 0.03,
        "unemployment_rate": 0.03,
    }
    meta["simulatorCoefficients"] = {
        "mobile_subscriptions_per_100": 1.8,
        "internet_users_pct": 2.5,
        "domestic_credit_gdp_pct": 3.2,
        "renewable_energy_share": 0.9,
    }
    meta["normalizationBounds"] = {
        "borrowerGap": {"p5": -300, "p95": 180},
        "ndGainReadiness": {"min": 0, "max": 1},
        "renewableEnergyShare": {"min": 0, "max": 100},
        "informClimateRisk": {"min": 0, "max": 10},
        "co2PerCapita": {"min": 0, "max": 40},
    }

    # Borrower gap winsorization from actual opportunity gaps
    gaps = [c["borrower"]["gap"] for c in countries if c.get("borrower")]
    if gaps:
        meta["normalizationBounds"]["borrowerGap"] = {
            "p5": round(float(np.percentile(gaps, 5)), 2),
            "p95": round(float(np.percentile(gaps, 95)), 2),
        }

    if panel is not None:
        print("\n3. Fitting Gradient Boosting sensitivities from panel...")
        try:
            importances, coeffs, bounds = fit_simulator_from_panel(panel)
            meta["featureImportances"] = importances
            meta["simulatorCoefficients"] = coeffs
            meta["normalizationBounds"].update(bounds)
            meta["panelDerived"] = True
            meta["panelRows"] = int(len(panel))
        except Exception as exc:  # noqa: BLE001 — keep pipeline resilient
            print(f"   Warning: panel GB fit failed ({exc}); keeping placeholders.")
            meta["panelDerived"] = False
    else:
        meta["panelDerived"] = False

    return meta


def main():
    print("InclusiFin Data Pipeline")
    print("=" * 50)
    print(f"RAW_DIR = {RAW_DIR}")
    print(f"OUT_DIR = {OUT_DIR}")

    required = [
        "opportunity_gap_borrowers.csv",
        "opportunity_gap_depositors.csv",
        "model_results_borrowers.csv",
        "model_results_depositors.csv",
    ]
    missing = [f for f in required if not (RAW_DIR / f).exists()]
    if missing:
        print(f"ERROR: Missing required files in {RAW_DIR}:")
        for f in missing:
            print(f"  - {f}")
        sys.exit(1)

    print("\n0. Loading panel...")
    panel = load_panel()
    panel_by_iso: dict[str, dict] = {}
    if panel is not None:
        print(f"   Loaded {len(panel)} rows × {panel.shape[1]} cols")
        panel_by_iso = extract_latest_indicators(panel)
        print(f"   Latest-year indicators for {len(panel_by_iso)} countries")

    print("\n1. Building countries.json...")
    countries = build_countries_json(panel_by_iso)
    out_countries = OUT_DIR / "countries.json"
    with open(out_countries, "w", encoding="utf-8") as f:
        json.dump(countries, f, indent=2, ensure_ascii=False)
    with_green = sum(
        1
        for c in countries
        if any(
            c.get(k) is not None
            for k in (
                "ndGainReadiness",
                "renewableEnergyShare",
                "informClimateRisk",
                "co2PerCapita",
            )
        )
    )
    print(f"   ✓ Wrote {len(countries)} country records to {out_countries}")
    print(f"   Countries with ≥1 green indicator: {with_green}")

    print("\n2. Building model_meta.json...")
    meta = build_model_meta(countries, panel)
    out_meta = OUT_DIR / "model_meta.json"
    with open(out_meta, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2, ensure_ascii=False)
    print(f"   ✓ Wrote model metadata to {out_meta}")

    print("\n" + "=" * 50)
    print("Pipeline complete!")
    regions = set(c["region"] for c in countries)
    incomes = set(c["incomeGroup"] for c in countries)
    west_africa = [c for c in countries if c.get("subRegion") == "West Africa"]
    print(f"  Countries: {len(countries)}")
    print(f"  Regions: {sorted(regions)}")
    print(f"  Income groups: {sorted(incomes)}")
    print(f"  West Africa tagged: {len(west_africa)}")
    nga = next((c for c in countries if c["iso3"] == "NGA"), None)
    if nga:
        print(
            f"  Nigeria (NGA): gap={nga['borrower']['gap']:+.2f}, "
            f"region={nga['region']}, subRegion={nga.get('subRegion')}, "
            f"income={nga['incomeGroup']}, "
            f"mobile={nga.get('mobileSubscriptionsPer100')}, "
            f"renewable={nga.get('renewableEnergyShare')}, "
            f"ndGain={nga.get('ndGainReadiness')}, "
            f"inform={nga.get('informClimateRisk')}"
        )


if __name__ == "__main__":
    main()
