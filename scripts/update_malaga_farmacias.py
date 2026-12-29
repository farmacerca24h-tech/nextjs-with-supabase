import io
import os
import re
import time
import unicodedata
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional, Tuple
from zoneinfo import ZoneInfo

from bs4 import BeautifulSoup
from curl_cffi import requests as cffi_requests
from pdfminer.high_level import extract_text as pdf_extract_text
from pdfminer.layout import LAParams

SUPABASE_URL = re.sub(
    r"/rest/v1.*$", "", os.environ["SUPABASE_URL"].strip().rstrip("/")
).rstrip("/")
SUPABASE_SERVICE_ROLE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"].strip()

MUNICIPALITY_CANONICAL: Dict[str, str] = {
    "MALAGA": "Málaga",
    "COIN": "Coín",
    "GUARO": "Guaro",
    "ALHAURIN DE LA TORRE": "Alhaurín de la Torre",
    "ALHAURIN EL GRANDE": "Alhaurín el Grande",
    "COMARES": "Comares",
    "ANTEQUERA": "Antequera",
    "VILLANUEVA DE ALGAIDAS": "Villanueva de Algaidas",
    "CAMPILLOS": "Campillos",
    "JIMERA DE LIBAR": "Jimera de Líbar",
    "RONDA": "Ronda",
    "YUNQUERA": "Yunquera",
    "MONTECORTO": "Montecorto",
    "PUJERRA": "Pujerra",
    "FARAJAN": "Faraján",
    "JUZCAR": "Júzcar",
    "BENADALID": "Benadalid",
    "CARRATRACA": "Carratraca",
    "MARBELLA": "Marbella",
    "TORREMOLINOS": "Torremolinos",
    "BENALMADENA": "Benalmádena",
    "BENALMADENA COSTA": "Benalmádena Costa",
    "COSTA": "Benalmádena Costa",
    "ARROYO DE LA MIEL": "Arroyo de la Miel",
    "FUENGIROLA": "Fuengirola",
    "MIJAS": "Mijas",
    "MIJAS COSTA": "Mijas Costa",
    "LAS LAGUNAS": "Las Lagunas",
    "VELEZ-MALAGA": "Vélez-Málaga",
    "VELEZ MALAGA": "Vélez-Málaga",
    "TORRE DEL MAR": "Torre del Mar",
    "CALETA DE VELEZ": "Caleta de Vélez",
    "ALMAYATE": "Almayate",
    "BENAJARAFE": "Benajarafe",
    "TORRE DE BENAGALBON": "Torre de Benagalbón",
    "ALMACHAR": "Almáchar",
    "TORROX": "Torrox",
    "NERJA": "Nerja",
    "RINCON DE LA VICTORIA": "Rincón de la Victoria",
    "CUEVAS DEL BECERRO": "Cuevas del Becerro",
    "PIZARRA": "Pizarra",
    "CAMPANILLAS": "Campanillas",
    "ALORA": "Álora",
    "ESTEPONA": "Estepona",
    "SAN PEDRO ALCANTARA": "San Pedro Alcántara",
    "SAN PEDRO DE ALCANTARA": "San Pedro Alcántara",
    "BENAHAVIS": "Benahavís",
    "EL BURGO": "El Burgo",
    "BURGO (EL)": "El Burgo",
    "ALAMEDA": "Alameda",
    "ALOZAINA": "Alozaina",
    "ARCHIDONA": "Archidona",
    "ARDALES": "Ardales",
    "CARTAMA": "Cártama",
    "ESTACION": "Cártama",
    "CASABERMEJA": "Casabermeja",
    "CUEVAS DE SAN MARCOS": "Cuevas de San Marcos",
    "MANILVA": "Manilva",
    "LA CALA DEL MORAL": "La Cala del Moral",
    "LA CALA DE MORAL": "La Cala del Moral",
    "FUENTE DE PIEDRA": "Fuente de Piedra",
    "COLMENAR": "Colmenar",
    "HUMILLADERO": "Humilladero",
    "CASARABONELA": "Casarabonela",
    "RIOGORDO": "Riogordo",
    "TOLOX": "Tolox",
    "MOLLINA": "Mollina",
}

MUNICIPALITY_CENTERS: Dict[str, Tuple[float, float, float]] = {
    "Málaga": (36.7213, -4.4214, 14.0),
    "Campanillas": (36.7336, -4.5508, 6.0),
    "Alhaurín de la Torre": (36.6625, -4.5608, 8.0),
    "Alhaurín el Grande": (36.6431, -4.6872, 7.0),
    "Ronda": (36.7423, -5.1671, 8.0),
    "Arroyo de la Miel": (36.5975, -4.5356, 4.5),
    "Benalmádena": (36.5950, -4.5450, 6.0),
    "Benalmádena Costa": (36.5936, -4.5215, 4.5),
    "Vélez-Málaga": (36.7822, -4.1021, 7.0),
    "Torre del Mar": (36.7417, -4.0956, 5.0),
    "Caleta de Vélez": (36.7492, -4.0692, 4.0),
    "Almayate": (36.7367, -4.1292, 4.0),
    "Benajarafe": (36.7167, -4.1983, 4.0),
    "Estepona": (36.4276, -5.1459, 10.0),
    "Nerja": (36.7460, -3.8758, 6.0),
    "Torrox": (36.7575, -3.9522, 6.0),
    "Rincón de la Victoria": (36.7169, -4.2797, 6.0),
    "La Cala del Moral": (36.7145, -4.3119, 4.0),
    "Torre de Benagalbón": (36.7131, -4.2531, 4.0),
    "Coín": (36.6594, -4.7567, 7.0),
    "Marbella": (36.5101, -4.8824, 15.0),
    "San Pedro Alcántara": (36.4878, -4.9917, 6.0),
    "Benahavís": (36.5219, -5.0453, 8.0),
    "Cártama": (36.7114, -4.6306, 8.0),
    "Antequera": (37.0194, -4.5612, 10.0),
    "Mijas": (36.5700, -4.6360, 10.0),
    "Mijas Costa": (36.5250, -4.6550, 10.0),
    "Las Lagunas": (36.5415, -4.6330, 5.0),
    "Fuengirola": (36.5396, -4.6247, 6.0),
    "Torremolinos": (36.6219, -4.4998, 6.0),
    "Álora": (36.8231, -4.7019, 7.0),
    "Pizarra": (36.7656, -4.7086, 6.0),
    "Archidona": (37.0956, -4.3889, 7.0),
    "Manilva": (36.3764, -5.2500, 7.0),
    "Alameda": (37.2094, -4.6589, 5.0),
    "Campillos": (37.0472, -4.8628, 6.0),
    "Mollina": (37.1233, -4.6561, 5.0),
    "Cuevas de San Marcos": (37.2656, -4.4150, 5.0),
    "Cuevas del Becerro": (36.8764, -5.0461, 5.0),
    "Colmenar": (36.9056, -4.3372, 5.0),
    "Humilladero": (37.1144, -4.7022, 5.0),
    "Casarabonela": (36.7847, -4.8439, 5.0),
    "Casabermeja": (36.8944, -4.4289, 5.0),
    "Riogordo": (36.9153, -4.2944, 5.0),
    "Tolox": (36.6872, -4.9044, 5.0),
    "El Burgo": (36.7892, -4.9483, 5.0),
    "Ardales": (36.8772, -4.8442, 5.0),
    "Fuente de Piedra": (37.1369, -4.7303, 5.0),
    "Comares": (36.8492, -4.2469, 5.0),
    "Alozaina": (36.7294, -4.8572, 5.0),
    "Júzcar": (36.6258, -5.1703, 5.0),
    "Villanueva de Algaidas": (37.1856, -4.4486, 5.0),
    "Jimera de Líbar": (36.6503, -5.2747, 5.0),
    "Yunquera": (36.7333, -4.9206, 5.0),
    "Montecorto": (36.8153, -5.2975, 5.0),
    "Pujerra": (36.6131, -5.1503, 5.0),
    "Faraján": (36.6156, -5.1886, 5.0),
    "Benadalid": (36.6056, -5.2692, 5.0),
    "Carratraca": (36.8517, -4.8192, 5.0),
    "Guaro": (36.6594, -4.8358, 5.0),
    "Almáchar": (36.8094, -4.2156, 5.0),
}


def build_session() -> cffi_requests.Session:
    session = cffi_requests.Session(impersonate="chrome", verify=False)
    session.headers.update(
        {
            "Accept-Language": "es-ES,es;q=0.9",
            "Cache-Control": "no-cache",
        }
    )
    return session


SESSION = build_session()


def decode_html_bytes(raw_bytes: bytes) -> str:
    try:
        return raw_bytes.decode("utf-8")
    except UnicodeDecodeError:
        return raw_bytes.decode("windows-1252", errors="replace")


def fetch_url(
    url: str,
    params: Optional[Dict[str, str]] = None,
    headers: Optional[Dict[str, str]] = None,
    timeout: int = 40,
    max_retries: int = 4,
) -> cffi_requests.Response:
    global SESSION
    for attempt in range(1, max_retries + 1):
        try:
            resp = SESSION.get(url, params=params, headers=headers, timeout=timeout)
        except cffi_requests.exceptions.RequestException:
            if attempt < max_retries:
                try:
                    SESSION.close()
                except Exception:
                    pass
                SESSION = build_session()
                time.sleep(3 * (2 ** (attempt - 1)))
                continue
            raise

        if resp.status_code in (429, 502, 503, 504) and attempt < max_retries:
            time.sleep(3 * (2 ** (attempt - 1)))
            continue
        resp.raise_for_status()
        return resp
    raise RuntimeError(f"Exhausted retries for {url}")


def split_phones(raw_phone: str) -> str:
    digits = re.sub(r"\D", "", raw_phone or "")
    if not digits:
        return ""
    chunks = [
        digits[i : i + 9]
        for i in range(0, len(digits), 9)
        if len(digits[i : i + 9]) == 9
    ]
    return " / ".join(chunks)


def normalize_locality_and_sector(raw_loc: str) -> Tuple[str, str]:
    clean = " ".join((raw_loc or "").split()).strip().rstrip(".")
    m_art = re.match(r"^(.+?)\s*\((El|La|Los|Las)\)$", clean, flags=re.IGNORECASE)
    if m_art:
        clean = f"{m_art.group(2)} {m_art.group(1)}"

    norm = unicodedata.normalize("NFKD", clean.upper())
    norm = "".join(ch for ch in norm if not unicodedata.combining(ch))

    if "CAMPANILLAS" in norm:
        return "Campanillas", clean
    if any(k in norm for k in ("SECTOR ", "BARRIADA ", "PARQUE DEL CINE", "CENTRO")):
        return "Málaga", clean
    if norm in MUNICIPALITY_CANONICAL:
        return MUNICIPALITY_CANONICAL[norm], ""
    return clean.title(), ""


def slugify_municipality(name: str) -> str:
    localidad, _ = normalize_locality_and_sector(name)
    norm = unicodedata.normalize("NFKD", localidad.lower())
    norm = "".join(ch for ch in norm if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", "-", norm).strip("-") or "malaga"


def normalize_street_key(address: str) -> str:
    s = unicodedata.normalize("NFKD", (address or "").upper())
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = re.sub(r"(29\d{3})\s*[A-Z\s\-\(\)]*$", " ", s)
    s = re.sub(r"\([^)]*\)", " ", s)
    if " - " in s:
        s = s.split(" - ")[0]
    s = re.sub(r"\bS\s*/\s*N\b", " ", s)
    s = re.sub(r"(?:^|\s)(?:C/\.?|Pº|Nº)(?=\s|$)", " ", s)
    s = re.sub(
        r"\b(LOCAL|LCAL|BAJO|BLOQUE|BLQ|FASE|PORTAL|PISO)\s*[A-Z0-9\-\.]*$",
        " ",
        s,
    )
    s = re.sub(
        r"\b(CALLE|CL|AVENIDA|AVDA|AV|PLAZA|PZA|PL|PASEO|PSO|CARRETERA|CTRA|CRTA|"
        r"CARRIL|CAMINO|CMNO|BLVR|BULEVAR|PASAJE|PSJE|URBANIZACION|URB|BARRIADA|BDA|"
        r"EDIFICIO|EDIF|RESIDENCIAL|RES|CONJUNTO|CONJ|NUMERO|NUM|N|"
        r"DE|DEL|LA|LAS|EL|LOS|Y|A|AL|POR)\b",
        " ",
        s,
    )
    tokens = re.findall(r"[A-Z0-9]+", s)
    if not tokens:
        return ""
    words = [t for t in tokens if t.isalpha()]
    nums = [t for t in tokens if t.isdigit()]
    first_num = nums[0] if nums else ""
    return "".join(words)[:20] + first_num


def clean_direccion_storage(direccion: str) -> str:
    s = " ".join((direccion or "").split()).strip()
    if s.count("(") > s.count(")"):
        s = f"{s})"
    s = re.sub(r"\s*-\s*(?:Benalmadena|Cartama)\s*$", "", s, flags=re.IGNORECASE)
    return s.strip()


def normalize_street_key_for_matching(address: str) -> str:
    s = (address or "").upper()
    s = re.sub(r"\bN[º°]\.?\s*", " ", s)
    s = re.sub(r"\bP[º°]\.?\s*", " ", s)
    s = unicodedata.normalize("NFKD", s)
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = re.sub(r"(29\d{3})\s*[A-Z\s\-\(\)]*$", " ", s)
    s = re.sub(r"\([^)]*\)", " ", s)
    s = re.sub(r"\([^)]*$", " ", s)
    if " - " in s:
        s = s.split(" - ")[0]
    s = re.sub(r"\bS\s*/\s*N\b", " ", s)
    s = re.sub(r"(?:^|\s)C/\.?(?=\s|$)", " ", s)
    s = re.sub(
        r"\b(?:LOCAL|LCAL|LOC|LC|BAJO|BLOQUE|BLQ|BQ|FASE|PORTAL|PISO)\b[,\.\s]*[A-Z0-9\-\.]*$",
        " ",
        s,
    )
    s = re.sub(r"\bESQ\.?\b.*$", " ", s)
    s = re.sub(
        r"\b(CALLE|CL|AVENIDA|AVDA|AV|PLAZA|PZA|PL|PASEO|PSO|CARRETERA|CTRA|CRTA|"
        r"CARRIL|CAMINO|CMNO|BLVR|BULEVAR|PASAJE|PSJE|URBANIZACION|URB|BARRIADA|BDA|"
        r"EDIFICIO|EDIF|EDF|ED|RESIDENCIAL|RESID|RES|CONJUNTO|CONJ|COLONIA|STA|SANTA|SAN|"
        r"LOCAL|LCAL|LOC|LC|L|NUMERO|NUM|N|"
        r"DE|DEL|LA|LAS|EL|LOS|Y|A|AL|POR)\b",
        " ",
        s,
    )
    tokens = re.findall(r"[A-Z0-9]+", s)
    if not tokens:
        return ""
    words = [t for t in tokens if t.isalpha()]
    nums = [t for t in tokens if t.isdigit()]
    first_num = nums[0] if nums else ""
    return "".join(words)[:20] + first_num


def address_match_signature(address: str) -> Tuple[List[str], List[str]]:
    s = (address or "").upper()
    s = re.sub(r"\bN[º°]\.?\s*", " ", s)
    s = re.sub(r"\bP[º°]\.?\s*", " ", s)
    s = unicodedata.normalize("NFKD", s)
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = re.sub(r"\s*-\s*(?:BENALMADENA|CARTAMA)\s*$", " ", s)
    s = re.sub(r"\bS\s*/\s*N\b", " ", s)
    s = re.sub(r"[^A-Z0-9\s]", " ", s)
    stop = {
        "CALLE", "C", "CL", "AVENIDA", "AVDA", "AV", "PLAZA", "PZA", "PL", "PASEO", "PSO",
        "CARRETERA", "CTRA", "CRTA", "CARRIL", "CAMINO", "CMNO", "BULEVAR", "BLVR", "PASAJE", "PSJE",
        "URBANIZACION", "URB", "BARRIADA", "BDA", "EDIFICIO", "EDIF", "EDF", "ED", "RESIDENCIAL",
        "RESID", "RES", "CONJUNTO", "CONJ", "COLONIA", "LOCAL", "LCAL", "LOC", "LC", "L", "BAJO",
        "BLOQUE", "BLQ", "BQ", "PORTAL", "FASE", "PISO", "NUMERO", "NUM", "N", "DE", "DEL", "LA",
        "LAS", "EL", "LOS", "Y", "A", "AL", "EN", "POR", "ESQ", "ESQUINA", "FRENTE", "JUNTO", "CERCA",
        "STA", "SANTA", "SAN", "I", "II", "III",
    }
    toks = [t for t in s.split() if t not in stop]
    words = [t for t in toks if t.isalpha() and len(t) >= 3]
    nums = [t for t in toks if t.isdigit()]
    return words, nums


def is_same_pharmacy_address(addr1: str, addr2: str) -> bool:
    k1 = normalize_street_key_for_matching(addr1)
    k2 = normalize_street_key_for_matching(addr2)
    if k1 and k1 == k2:
        return True
    w1, n1 = address_match_signature(addr1)
    w2, n2 = address_match_signature(addr2)
    if not w1 or not w2:
        return False

    both_have_nums = bool(n1 and n2)
    if both_have_nums and n1[0] != n2[0]:
        return False

    shorter, longer = (w1, w2) if len(w1) <= len(w2) else (w2, w1)
    matched = 0
    for a in shorter:
        for b in longer:
            if a == b or (
                len(a) >= 4
                and len(b) >= 4
                and SequenceMatcher(None, a, b).ratio() >= 0.80
            ):
                matched += 1
                break

    coverage = matched / len(shorter)
    full_sim = SequenceMatcher(None, " ".join(w1), " ".join(w2)).ratio()

    if both_have_nums:
        if len(shorter) >= 2 and coverage >= 0.85:
            return True
        if len(shorter) == 1 and matched == 1 and len(shorter[0]) >= 5:
            return True
        if full_sim >= 0.82:
            return True
    else:
        if matched >= 2 and coverage >= 0.85:
            return True
    return False


def scrape_icofma_spd_pdf(now_iso: str) -> List[Dict[str, str]]:
    pdf_url = (
        "https://www.icofma.es/wp-content/uploads/2023/06/"
        "Listado_Farmacias_que_hacen_SPD_web_20230608.pdf"
    )
    resp = fetch_url(pdf_url, timeout=45)
    if not resp.content.lstrip().startswith(b"%PDF"):
        preview = decode_html_bytes(resp.content[:300]).replace("\n", " ")
        raise RuntimeError(
            f"ICOFMA SPD URL did not return a PDF "
            f"(status={resp.status_code}, content_type={resp.headers.get('Content-Type')}, "
            f"final_url={resp.url}): {preview}"
        )
    laparams = LAParams(char_margin=80.0, line_margin=0.25, word_margin=0.1)
    raw_pdf_text = pdf_extract_text(io.BytesIO(resp.content), laparams=laparams)

    cleaned_text = re.sub(
        r"Ubicaci[oó]n\s+C[oó]digo\s+postal\s+Farmacia\s+Direcci[oó]n\s+Tel[eé]fono",
        "\n",
        raw_pdf_text,
        flags=re.IGNORECASE,
    )

    row_pattern = re.compile(
        r"([A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s\-\(\)\.]+?)\s+"
        r"\b(29\d{3})\b\s+"
        r"(.*?)\s+"
        r"([679]\d{2}[\s\.]*\d{3}[\s\.]*\d{3}|[679]\d{2}[\s\.]*\d{2}[\s\.]*\d{2}[\s\.]*\d{2})",
        re.DOTALL,
    )

    street_split_pattern = re.compile(
        r"(?:^|\s)(C/\.?|CALLE|AV\.?|AVDA\.?|AVENIDA|PL\.?|PZA\.?|PLAZA|PASEO|Pº|"
        r"CARRIL|CTRA\.?|CARRETERA|CRTA\.?|BLVR\.?|BULEVAR|CAMINO|ALAMEDA|URB\.?|URBANIZACI[ÓO]N|"
        r"EDIF\.?|EDIFICIO|PUERTA|CAPIT[ÁA]N|PASAJE|BDA\.?|BARRIADA|JARDINES|MAESTRANZA|SAN\s+BARTOLOM[ÉE])(?=[\s,])",
        re.IGNORECASE,
    )

    results: List[Dict[str, str]] = []
    seen_keys = set()

    for match in row_pattern.finditer(cleaned_text):
        ubicacion_raw, cp, middle_raw, telefono_raw = match.groups()
        localidad, sector = normalize_locality_and_sector(ubicacion_raw)
        middle_clean = " ".join(middle_raw.split()).strip()

        street_match = next(
            (m for m in street_split_pattern.finditer(middle_clean) if m.start(1) > 2),
            None,
        )
        if street_match:
            split_idx = street_match.start(1)
            titular = middle_clean[:split_idx].strip(" -.,")
            direccion = middle_clean[split_idx:].strip()

        else:
            titular = middle_clean
            direccion = middle_clean

        phone_norm = split_phones(telefono_raw)
        first_phone = phone_norm.split(" / ")[0] if phone_norm else ""
        slug = re.sub(r"[^A-Z0-9]", "", f"{cp}{titular}{direccion}".upper())[:24]
        unique_key = f"MALAGA-{cp}-{first_phone}" if first_phone else f"MALAGA-{cp}-{slug}"

        if unique_key in seen_keys:
            continue
        seen_keys.add(unique_key)

        results.append(
            {
                "pharmacy_key": unique_key,
                "titular": titular,
                "direccion": direccion,
                "codigo_postal": cp,
                "localidad": localidad,
                "sector": sector,
                "telefono": phone_norm,
                "horario_habitual": "Horario habitual",
                "service_status": "STANDARD",
                "source_url": pdf_url,
                "updated_at": now_iso,
            }
        )

    return results


def fetch_datos_card(
    datos_id: str, referer_url: str, cache: Dict[str, Dict[str, str]]
) -> Dict[str, str]:
    if datos_id in cache:
        return cache[datos_id]

    resp = fetch_url(
        "https://farmaciasguardia.farmaceuticos.com/web_guardias/datos.asp",
        params={"id": datos_id},
        headers={"Referer": referer_url},
        timeout=25,
    )
    soup = BeautifulSoup(decode_html_bytes(resp.content), "html.parser")
    info = {
        "titular": "",
        "direccion": "",
        "codigo_postal": "",
        "localidad": "",
        "telefono": "",
    }
    for tr in soup.find_all("tr"):
        cells = [
            " ".join(td.get_text(" ", strip=True).split())
            for td in tr.find_all(["td", "th"])
        ]
        if len(cells) >= 2:
            label = cells[0].upper()
            val = cells[1].strip()
            if "TITULAR" in label:
                info["titular"] = val
            elif "DIRECCI" in label:
                info["direccion"] = val
            elif "LOCALIDAD" in label:
                cp_m = re.search(r"\((\d{5})\)", val)
                if cp_m:
                    info["codigo_postal"] = cp_m.group(1)
                loc_clean = re.sub(r"\(\d{5}\)\s*-?\s*", "", val).strip()
                if loc_clean:
                    info["localidad"] = loc_clean
            elif "TEL" in label and "FAX" not in label:
                info["telefono"] = split_phones(val)

    cache[datos_id] = info
    time.sleep(0.15)
    return info


def collect_official_malaga_pharmacies(
    existing_db_rows: List[Dict[str, Any]],
    rotation_days: int = 30,
    step_days: int = 1,
) -> List[Dict[str, Any]]:
    madrid_now = datetime.now(ZoneInfo("Europe/Madrid"))
    now_iso = madrid_now.isoformat()

    records: List[Dict[str, Any]] = scrape_icofma_spd_pdf(now_iso)
    print(f"Loaded {len(records)} official Málaga pharmacies from ICOFMA SPD PDF.")

    records_by_pk: Dict[str, Dict[str, Any]] = {}
    records_by_loc: Dict[str, List[Dict[str, Any]]] = {}
    for rec in records:
        records_by_pk[rec["pharmacy_key"]] = rec
        records_by_loc.setdefault(rec["localidad"], []).append(rec)

    db_by_loc: Dict[str, List[Dict[str, Any]]] = {}
    for row in existing_db_rows:
        loc = str(row.get("localidad") or "")
        if loc:
            db_by_loc.setdefault(loc, []).append(row)

    index_url = "https://farmaciasguardia.farmaceuticos.com/web_guardias/publico/Provincia_pNew.asp?id=29"
    guardias_url = "https://farmaciasguardia.farmaceuticos.com/web_guardias/Guardias.asp"

    init_resp = fetch_url(index_url, timeout=30)
    init_soup = BeautifulSoup(decode_html_bytes(init_resp.content), "html.parser")

    seen_codes = {"29000089", "29000095", "29000096", "29000066"}
    zones: List[Tuple[str, str]] = []
    for opt in init_soup.find_all("option"):
        val = (opt.get("value") or "").strip()
        label = " ".join(opt.get_text().split())
        if val.isdigit() and val.startswith("29000") and val not in seen_codes:
            seen_codes.add(val)
            zones.append((val, label))

    sample_dates = [
        f"{dt.day}/{dt.month}/{dt.year}"
        for dt in (
            madrid_now + timedelta(days=i * step_days)
            for i in range(max(1, rotation_days))
        )
    ]
    num_dates = len(sample_dates)
    perm_threshold = max(3, num_dates // 2) if num_dates >= 4 else 1

    duty_tracker: Dict[str, Dict[str, object]] = {}
    datos_cache: Dict[str, Dict[str, str]] = {}
    logged_datos_sample = False
    ignore_prefixes = (
        "SON LAS ",
        "RECUERDE ",
        "GUARDIAS ",
        "DE 9",
        "DE 0",
        "DE 1",
        "DE 2",
        "SELECCIONE",
        "FECHA",
        "NOTA",
        "AVISO",
    )

    for d_idx, date_str in enumerate(sample_dates, start=1):
        before_count = len(records)
        for code, zone_label in zones:
            resp = fetch_url(
                guardias_url,
                params={
                    "date": date_str,
                    "vzona": code,
                    "vmenu": "1",
                    "provincia": "29",
                },
                headers={"Referer": index_url},
                timeout=30,
            )
            soup = BeautifulSoup(decode_html_bytes(resp.content), "html.parser")

            row_datos_map: Dict[str, str] = {}
            for tag in soup.find_all(["a", "img", "td", "div"]):
                attr_blob = f"{tag.get('href', '')} {tag.get('onclick', '')}"
                id_m = re.search(
                    r"datos\.asp\?id=(\d+)", attr_blob, flags=re.IGNORECASE
                )
                if id_m:
                    container = tag.find_parent("tr") or tag.parent
                    if container:
                        row_text = " ".join(
                            container.get_text(" ", strip=True).split()
                        )
                        row_datos_map[row_text] = id_m.group(1)

            if not row_datos_map and not logged_datos_sample:
                for tr in soup.find_all("tr"):
                    if "datos farmacia" in tr.get_text(" ", strip=True).lower():
                        print(f"[DIAGNOSTIC Guardias.asp TR]: {str(tr)[:600]}")
                        logged_datos_sample = True
                        break

            text_lines = [
                " ".join(line.split())
                for line in soup.get_text("\n", strip=True).splitlines()
                if line.strip()
            ]

            current_tier = ""
            current_hours = ""

            for i, line in enumerate(text_lines):
                upper_line = line.upper()
                if "GUARDIAS TODO EL D" in upper_line:
                    current_tier = "GUARDIAS TODO EL DÍA"
                    if i + 1 < len(text_lines) and "DE " in text_lines[i + 1].upper():
                        current_hours = text_lines[i + 1]
                    continue

                if "GUARDIAS DE D" in upper_line or "GUARDIAS DIURNAS" in upper_line:
                    current_tier = "GUARDIAS DE DÍA"
                    if i + 1 < len(text_lines) and "DE " in text_lines[i + 1].upper():
                        current_hours = text_lines[i + 1]
                    continue

                if not current_tier or any(
                    upper_line.startswith(p) for p in ignore_prefixes
                ):
                    continue

                if " - " not in line or len(line) < 8:
                    continue

                clean_entry = re.sub(
                    r"(?i)^.*?Datos\s+farmacia\s*", "", line
                ).strip()
                address_part, loc_part = clean_entry.rsplit(" - ", 1)
                address_clean = clean_direccion_storage(address_part)
                raw_loc = loc_part.strip() or zone_label

                if not address_clean or not any(
                    c.isdigit() or "/" in c for c in address_clean
                ):
                    if "S/N" not in address_clean.upper() and not any(
                        kw in address_clean.upper()
                        for kw in (
                            "CALLE",
                            "C/",
                            "AV",
                            "PLAZA",
                            "PZA",
                            "PASEO",
                            "CTRA",
                            "CARRETERA",
                            "REAL",
                            "VERACRUZ",
                        )
                    ):
                        continue

                localidad, sector = normalize_locality_and_sector(raw_loc)

                matched_rec = next(
                    (
                        r
                        for r in records_by_loc.get(localidad, [])
                        if is_same_pharmacy_address(str(r["direccion"]), address_clean)
                    ),
                    None,
                )

                if matched_rec is not None:
                    pk = str(matched_rec["pharmacy_key"])
                    if sector and not matched_rec.get("sector"):
                        matched_rec["sector"] = sector
                else:
                    datos_info = {
                        "titular": "",
                        "direccion": "",
                        "codigo_postal": "",
                        "localidad": "",
                        "telefono": "",
                    }
                    for row_txt, d_id in row_datos_map.items():
                        if address_clean[:18] in row_txt:
                            datos_info = fetch_datos_card(
                                d_id, str(resp.url), datos_cache
                            )
                            break

                    if datos_info["localidad"]:
                        canon_loc, _ = normalize_locality_and_sector(
                            datos_info["localidad"]
                        )
                        if canon_loc and canon_loc != localidad:
                            localidad = canon_loc
                            matched_rec = next(
                                (
                                    r
                                    for r in records_by_loc.get(localidad, [])
                                    if is_same_pharmacy_address(
                                        str(r["direccion"]), address_clean
                                    )
                                ),
                                None,
                            )

                    if matched_rec is not None:
                        pk = str(matched_rec["pharmacy_key"])
                        if sector and not matched_rec.get("sector"):
                            matched_rec["sector"] = sector
                    else:
                        final_dir = clean_direccion_storage(
                            datos_info["direccion"] or address_clean
                        )
                        db_match = next(
                            (
                                r
                                for r in db_by_loc.get(localidad, [])
                                if is_same_pharmacy_address(
                                    str(r.get("direccion") or ""), final_dir
                                )
                            ),
                            None,
                        )
                        if db_match is not None:
                            pk = str(db_match["pharmacy_key"])
                        else:
                            street_key = normalize_street_key(final_dir)
                            mun_slug = slugify_municipality(localidad)
                            full_key = (
                                f"{mun_slug}::{street_key}"
                                if street_key
                                else re.sub(
                                    r"[^A-Z0-9]", "", f"{localidad}{final_dir}".upper()
                                )
                            )
                            clean_slug = re.sub(r"[^A-Z0-9\-]", "", full_key.upper())
                            pk = f"MALAGA-OFICIAL-{clean_slug}"

                        if pk in records_by_pk:
                            existing_rec = records_by_pk[pk]
                            if sector and not existing_rec.get("sector"):
                                existing_rec["sector"] = sector
                        else:
                            new_rec = {
                                "pharmacy_key": pk,
                                "titular": datos_info["titular"]
                                or (str(db_match.get("titular") or "") if db_match else ""),
                                "direccion": final_dir,
                                "codigo_postal": datos_info["codigo_postal"]
                                or (str(db_match.get("codigo_postal") or "") if db_match else ""),
                                "localidad": localidad,
                                "sector": sector
                                or (str(db_match.get("sector") or "") if db_match else ""),
                                "telefono": datos_info["telefono"]
                                or (str(db_match.get("telefono") or "") if db_match else ""),
                                "horario_habitual": "Horario habitual",
                                "service_status": "STANDARD",
                                "source_url": str(resp.url),
                                "updated_at": now_iso,
                            }
                            records.append(new_rec)
                            records_by_pk[pk] = new_rec
                            records_by_loc.setdefault(localidad, []).append(new_rec)

                if pk not in duty_tracker:
                    duty_tracker[pk] = {
                        "dates_24h": set(),
                        "dates_ext": set(),
                        "hours_24h": "",
                        "hours_ext": "",
                    }
                tracker = duty_tracker[pk]
                if "TODO EL D" in current_tier.upper():
                    tracker["dates_24h"].add(date_str)  # type: ignore[union-attr]
                    if current_hours:
                        tracker["hours_24h"] = current_hours
                else:
                    tracker["dates_ext"].add(date_str)  # type: ignore[union-attr]
                    if current_hours:
                        tracker["hours_ext"] = current_hours

            time.sleep(0.25)

        print(
            f"[Date {d_idx}/{num_dates}: {date_str}] "
            f"+{len(records) - before_count} new (total: {len(records)})"
        )

    for pk, t_info in duty_tracker.items():
        rec = records_by_pk.get(pk)
        if rec is None:
            continue
        n_24h = len(t_info["dates_24h"])  # type: ignore[arg-type]
        n_ext = len(t_info["dates_ext"])  # type: ignore[arg-type]
        h_24h = str(t_info["hours_24h"] or "DE 9:30 DE HOY A 9:30 DE MAÑANA")
        h_ext = str(t_info["hours_ext"] or "DE 9:30 A 22:00")

        if n_24h >= perm_threshold:
            rec["service_status"] = "24H"
            rec["horario_habitual"] = f"Permanente 24H - {h_24h}"
        elif n_ext >= perm_threshold:
            rec["service_status"] = "EXTENDED_12H+"
            rec["horario_habitual"] = f"Horario ampliado 12H+ - {h_ext}"
        else:
            rec["service_status"] = "STANDARD"
            rec["horario_habitual"] = "Horario habitual"

    return records



def build_supabase_headers() -> Dict[str, str]:
    headers = {
        "apikey": SUPABASE_SERVICE_ROLE_KEY,
        "Content-Type": "application/json",
        "User-Agent": "FarmaCerca24h-Updater/1.0",
    }
    if SUPABASE_SERVICE_ROLE_KEY.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {SUPABASE_SERVICE_ROLE_KEY}"
    return headers


def fetch_existing_db_rows() -> List[Dict[str, Any]]:
    sb_session = cffi_requests.Session()
    headers = build_supabase_headers()
    all_rows: List[Dict[str, Any]] = []
    page_size = 1000
    offset = 0

    while True:
        page_headers = dict(headers)
        page_headers["Range"] = f"{offset}-{offset + page_size - 1}"
        resp = sb_session.get(
            f"{SUPABASE_URL}/rest/v1/farmacias_malaga",
            params={
                "select": "pharmacy_key,titular,direccion,codigo_postal,localidad,sector,telefono,lat,lng"
            },
            headers=page_headers,
            timeout=30,
        )
        resp.raise_for_status()
        batch = resp.json()
        if not batch:
            break
        all_rows.extend(batch)
        if len(batch) < page_size:
            break
        offset += page_size

    return all_rows


MALAGA_LAT_MIN, MALAGA_LAT_MAX = 36.2, 37.4
MALAGA_LNG_MIN, MALAGA_LNG_MAX = -5.7, -3.7


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    p1, p2 = radians(lat1), radians(lat2)
    dp = radians(lat2 - lat1)
    dl = radians(lng2 - lng1)
    a = sin(dp / 2) ** 2 + cos(p1) * cos(p2) * sin(dl / 2) ** 2
    return 2 * 6371.0 * atan2(sqrt(a), sqrt(1 - a))


def in_malaga_bounds(lat: float, lng: float) -> bool:
    return (
        MALAGA_LAT_MIN <= lat <= MALAGA_LAT_MAX
        and MALAGA_LNG_MIN <= lng <= MALAGA_LNG_MAX
    )


def in_municipality_bounds(lat: float, lng: float, localidad: str) -> bool:
    if not in_malaga_bounds(lat, lng):
        return False
    center = MUNICIPALITY_CENTERS.get(localidad.strip())
    if center is None:
        return True
    clat, clng, max_km = center
    return haversine_km(lat, lng, clat, clng) <= max_km


def clean_address_for_geocoding(direccion: str) -> str:
    s = direccion or ""
    s = re.sub(r"\([^)]*\)", " ", s)
    s = re.sub(r"\([^)]*$", " ", s)
    s = re.sub(
        r"\s*-\s*(?:SECTOR|Benalmadena|Cartama|ESQUINA|JUNTO|RESID).*$",
        " ",
        s,
        flags=re.IGNORECASE,
    )
    s = re.sub(r"(?:^|\s)C/\.?\s*", " Calle ", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(?:AVDA\.?|AV\.)\s*|\bAV\s+", "Avenida ", s, flags=re.IGNORECASE)
    s = re.sub(r"\bPZA\.?\s*", "Plaza ", s, flags=re.IGNORECASE)
    s = re.sub(r"\bPJE\.?\s*", "Pasaje ", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(?:CRTA\.?|CTRA\.?)\s*", "Carretera ", s, flags=re.IGNORECASE)
    s = re.sub(r"\bN[ÚU]M\.?\s*", " ", s, flags=re.IGNORECASE)
    s = re.sub(r"\bN[º°]\.?\s*", " ", s, flags=re.IGNORECASE)
    s = re.sub(r"\bN\s+(?=\d)", " ", s, flags=re.IGNORECASE)
    s = re.sub(r"\bS\s*/\s*N\b", " ", s, flags=re.IGNORECASE)
    s = re.sub(
        r"\b(?:LOCAL|LCAL|LOC|LC|BAJO|BLOQUE|BLQ|BQ|FASE|PORTAL|PISO|BDA\.?|BARRIADA|"
        r"RESID\.?|RES\.?|URB\.?|CONJ\.?|ESQ\.?|ESQUINA|FRENTE|JUNTO|DETRAS)\b.*$",
        " ",
        s,
        flags=re.IGNORECASE,
    )
    m_ed = re.search(r"\b(?:EDIF\.?|EDF\.?|ED\.?|EDIFICIO)\b", s, flags=re.IGNORECASE)
    if m_ed and m_ed.start() > 4:
        before = s[: m_ed.start()]
        after = s[m_ed.end() :]
        if not re.search(r"\d", before):
            m_num = re.search(r"\b(\d+)\b", after)
            s = before + (f" {m_num.group(1)}" if m_num else "")
        else:
            s = before
    return " ".join(s.split()).strip(" ,.-")


def geocode_cartociudad(
    geo_session: cffi_requests.Session,
    direccion: str,
    localidad: str,
    codigo_postal: str,
) -> Tuple[Optional[float], Optional[float]]:
    dir_clean = clean_address_for_geocoding(direccion)
    if not dir_clean:
        return None, None

    query = f"{dir_clean}, {localidad.strip()}" if localidad.strip() else dir_clean
    params: Dict[str, str] = {"q": query, "limit": "5"}
    cp = codigo_postal.strip()
    if re.fullmatch(r"29\d{3}", cp):
        params["cod_postal_filter"] = cp

    try:
        resp = geo_session.get(
            "https://www.cartociudad.es/geocoder/api/geocoder/candidates",
            params=params,
            headers={"User-Agent": "FarmaCerca24h-Updater/1.0"},
            timeout=15,
        )
        if not resp.ok:
            return None, None
        candidates = resp.json()
        if not isinstance(candidates, list) or not candidates:
            return None, None

        # Priorizar candidatos de tipo portal frente a centroides de calle
        candidates.sort(key=lambda c: 0 if isinstance(c, dict) and c.get("type") == "portal" else 1)

        for cand in candidates:
            if not isinstance(cand, dict):
                continue
            lat = cand.get("lat")
            lng = cand.get("lng")
            if lat is not None and lng is not None:
                lat_f, lng_f = float(lat), float(lng)
                if in_municipality_bounds(lat_f, lng_f, localidad):
                    return lat_f, lng_f

            cand_id = cand.get("id")
            cand_type = cand.get("type")
            if cand_id and cand_type:
                find_resp = geo_session.get(
                    "https://www.cartociudad.es/geocoder/api/geocoder/find",
                    params={
                        "id": str(cand_id),
                        "type": str(cand_type),
                        "q": str(cand.get("address") or query),
                    },
                    headers={"User-Agent": "FarmaCerca24h-Updater/1.0"},
                    timeout=15,
                )
                if find_resp.ok:
                    fdata = find_resp.json()
                    flat, flng = fdata.get("lat"), fdata.get("lng")
                    if flat is not None and flng is not None:
                        lat_f, lng_f = float(flat), float(flng)
                        if in_municipality_bounds(lat_f, lng_f, localidad):
                            return lat_f, lng_f
    except Exception:
        return None, None
    return None, None


def geocode_photon(
    geo_session: cffi_requests.Session,
    direccion: str,
    localidad: str,
    codigo_postal: str,
) -> Tuple[Optional[float], Optional[float]]:
    dir_clean = clean_address_for_geocoding(direccion)
    partes = [p for p in (dir_clean, codigo_postal.strip(), localidad.strip(), "Málaga") if p]
    query = ", ".join(partes)

    try:
        resp = geo_session.get(
            "https://photon.komoot.io/api",
            params={
                "q": query,
                "limit": "5",
                "bbox": f"{MALAGA_LNG_MIN},{MALAGA_LAT_MIN},{MALAGA_LNG_MAX},{MALAGA_LAT_MAX}",
            },
            headers={"User-Agent": "FarmaCerca24h-Updater/1.0"},
            timeout=15,
        )
        if not resp.ok:
            return None, None
        features = resp.json().get("features", [])
        for feat in features:
            coords = feat.get("geometry", {}).get("coordinates")
            if isinstance(coords, list) and len(coords) >= 2:
                lng_f, lat_f = float(coords[0]), float(coords[1])
                if in_municipality_bounds(lat_f, lng_f, localidad):
                    return lat_f, lng_f
    except Exception:
        return None, None
    return None, None


def enrich_with_coordinates(
    rows: List[Dict[str, Any]],
    existing_db_rows: List[Dict[str, Any]],
) -> None:
    existing_coords: Dict[str, Tuple[float, float]] = {}
    for row in existing_db_rows:
        if row.get("lat") is not None and row.get("lng") is not None:
            existing_coords[str(row["pharmacy_key"])] = (
                float(row["lat"]),
                float(row["lng"]),
            )

    geo_session = cffi_requests.Session()
    from_cartociudad = 0
    from_photon = 0
    missed = 0

    for row in rows:
        key = str(row["pharmacy_key"])
        if key in existing_coords:
            row["lat"], row["lng"] = existing_coords[key]
            continue

        direccion = str(row.get("direccion", ""))
        localidad = str(row.get("localidad", ""))
        codigo_postal = str(row.get("codigo_postal", ""))

        lat, lng = geocode_cartociudad(geo_session, direccion, localidad, codigo_postal)
        if lat is not None:
            from_cartociudad += 1
        else:
            time.sleep(0.25)
            lat, lng = geocode_photon(geo_session, direccion, localidad, codigo_postal)
            if lat is not None:
                from_photon += 1
            else:
                missed += 1

        row["lat"] = lat
        row["lng"] = lng
        time.sleep(0.25)

    print(
        f"Coordinates ready: {len(existing_coords)} cached, "
        f"{from_cartociudad} via CartoCiudad, "
        f"{from_photon} via Photon OSM, "
        f"{missed} unresolved."
    )


def upsert_to_supabase(rows: List[Dict[str, Any]]) -> None:
    sb_session = cffi_requests.Session()
    headers = build_supabase_headers()
    headers["Prefer"] = "resolution=merge-duplicates,return=minimal"

    for idx in range(0, len(rows), 100):
        batch = rows[idx : idx + 100]
        resp = sb_session.post(
            f"{SUPABASE_URL}/rest/v1/farmacias_malaga",
            params={"on_conflict": "pharmacy_key"},
            json=batch,
            headers=headers,
            timeout=30,
        )
        if not resp.ok:
            print(f"Supabase POST {resp.status_code}: {resp.text}")
        resp.raise_for_status()


def main() -> None:
    existing_db_rows = fetch_existing_db_rows()
    print(f"Loaded {len(existing_db_rows)} existing rows from Supabase.")
    rows: List[Dict[str, Any]] = collect_official_malaga_pharmacies(
        existing_db_rows=existing_db_rows,
        rotation_days=30,
        step_days=1,
    )
    enrich_with_coordinates(rows, existing_db_rows)
    print(f"Upserting {len(rows)} official Málaga pharmacies to Supabase...")
    upsert_to_supabase(rows)
    print("Weekly Málaga pharmacy directory sync complete.")
