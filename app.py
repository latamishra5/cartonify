from __future__ import annotations

import io

import streamlit as st
from PIL import Image, ImageEnhance, ImageFilter

from src.toonify.auth import authenticate_user, get_connection, register_user
from src.toonify.image_processing import apply_style
from src.toonify.payments import create_payment, init_db as init_payment_db, validate_demo_payment


STYLE_OPTIONS = (
    "Comic Pop",
    "Ink Sketch",
    "Color Pencil",
    "Watercolor Toon",
    "Poster Edge",
)

STYLE_DETAILS = {
    "Comic Pop": ("Classic Cartoon", "Bold outlines and vibrant colors."),
    "Ink Sketch": ("Sketch", "Pencil sketch effect with realistic lines."),
    "Color Pencil": ("Pencil Color", "Soft pencil strokes with light colors."),
    "Watercolor Toon": ("Watercolor", "Smooth painted cartoon finish."),
    "Poster Edge": ("Poster Edge", "Strong comic edges and poster color."),
}


st.set_page_config(
    page_title="Toonify",
    page_icon="🎨",
    layout="wide",
    initial_sidebar_state="expanded",
)


def css() -> None:
    st.markdown(
        """
        <style>
        :root {
            --purple: #6f42e8;
            --purple-dark: #16073d;
            --purple-deep: #0c0328;
            --gold: #ffd96a;
            --ink: #171321;
            --muted: #6b6478;
            --line: #e6e1ef;
            --soft: #f8f6fd;
        }

        .stApp {
            background: #f7f5fb;
            color: var(--ink);
        }

        .block-container {
            max-width: 1460px;
            padding: 1.1rem 1.4rem 2rem;
        }

        [data-testid="stSidebar"] {
            background:
                radial-gradient(circle at 70% 10%, rgba(111, 66, 232, 0.36), transparent 28%),
                linear-gradient(180deg, #1c0a4d, #08011d);
            border-right: 0;
        }

        [data-testid="stSidebar"] h1,
        [data-testid="stSidebar"] h2,
        [data-testid="stSidebar"] h3,
        [data-testid="stSidebar"] p,
        [data-testid="stSidebar"] label {
            color: #ffffff;
        }

        [data-testid="stSidebar"] .stButton button {
            border-radius: 8px;
            min-height: 2.7rem;
            background: rgba(255,255,255,0.10);
            color: #ffffff;
            border: 1px solid rgba(255,255,255,0.12);
        }

        [data-testid="stSidebar"] .stTextInput input {
            background: #ffffff;
            color: #171321;
            border-radius: 8px;
        }

        .side-logo {
            color: var(--gold);
            font-size: 2.4rem;
            font-weight: 950;
            line-height: 1;
            margin-top: 0.4rem;
        }

        .side-tag {
            color: #d6c8ff;
            font-size: 0.86rem;
            margin: 0.35rem 0 1.35rem;
        }

        .side-item {
            color: #ffffff;
            padding: 0.78rem 0.95rem;
            border-radius: 8px;
            margin: 0.45rem 0;
            font-weight: 650;
        }

        .side-item.active {
            background: linear-gradient(135deg, rgba(137, 93, 255, 0.82), rgba(87, 50, 189, 0.78));
            box-shadow: 0 12px 26px rgba(0,0,0,0.22);
        }

        .premium-box {
            background: linear-gradient(135deg, #fff0b7, #fff8e5);
            border-radius: 8px;
            padding: 1rem;
            color: #241735;
            margin-top: 2rem;
        }

        .premium-box strong {
            display: block;
            margin-bottom: 0.45rem;
        }

        .topbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 1rem;
            margin-bottom: 1rem;
        }

        .hero-title {
            font-size: 1.75rem;
            font-weight: 950;
            margin: 0;
        }

        .hero-copy {
            color: var(--muted);
            font-size: 1rem;
            margin-top: 0.25rem;
        }

        .top-actions {
            display: flex;
            gap: 0.8rem;
            align-items: center;
            justify-content: flex-end;
        }

        .credit-pill {
            background: #ffffff;
            border: 1px solid var(--line);
            border-radius: 8px;
            padding: 0.55rem 0.9rem;
            font-weight: 850;
            box-shadow: 0 10px 25px rgba(34, 16, 84, 0.07);
        }

        div[data-testid="stVerticalBlockBorderWrapper"] {
            border-radius: 8px;
            border-color: var(--line);
            background: #ffffff;
            box-shadow: 0 16px 40px rgba(34, 16, 84, 0.08);
        }

        .card-title {
            font-weight: 900;
            font-size: 1.03rem;
            margin-bottom: 0.65rem;
        }

        .mini-card {
            border: 1px solid var(--line);
            background: #ffffff;
            border-radius: 8px;
            padding: 0.75rem;
            min-height: 5.25rem;
            text-align: center;
        }

        .mini-card.active {
            border-color: var(--purple);
            box-shadow: 0 0 0 1px rgba(111, 66, 232, 0.22), 0 12px 25px rgba(111, 66, 232, 0.13);
            background: linear-gradient(135deg, rgba(111,66,232,0.07), #ffffff);
        }

        .style-icon {
            font-size: 1.45rem;
            line-height: 1.3;
        }

        .style-name {
            font-size: 0.78rem;
            font-weight: 850;
            margin-top: 0.25rem;
        }

        .image-frame {
            border-radius: 8px;
            overflow: hidden;
            border: 1px solid var(--line);
            background: #f4f1fb;
        }

        .image-head {
            display: flex;
            align-items: center;
            gap: 0.45rem;
            font-weight: 900;
            margin-bottom: 0.7rem;
        }

        .center-chip {
            background: #ffffff;
            border: 1px solid #d8cdfa;
            color: var(--purple);
            border-radius: 999px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 2.8rem;
            height: 2.8rem;
            font-weight: 950;
            box-shadow: 0 10px 28px rgba(111,66,232,0.18);
            margin-top: 15rem;
        }

        .payment-card {
            background: linear-gradient(135deg, #fff5d7, #fffaf0);
            border: 1px solid #ffe2a1;
            border-radius: 8px;
            padding: 0.95rem 1rem;
        }

        .amount {
            font-size: 1.75rem;
            font-weight: 950;
        }

        .empty-preview {
            min-height: 455px;
            border: 1px dashed #d4c8f7;
            border-radius: 8px;
            display: grid;
            place-items: center;
            text-align: center;
            background:
                linear-gradient(135deg, rgba(255,255,255,0.82), rgba(255,255,255,0.94)),
                repeating-linear-gradient(45deg, #fbfaff 0 14px, #f4f0ff 14px 28px);
        }

        .empty-preview strong {
            font-size: 1.35rem;
        }

        .gallery-card {
            border: 1px solid var(--line);
            border-radius: 8px;
            padding: 0.65rem;
            background: #ffffff;
        }

        .stButton button,
        .stDownloadButton button,
        .stFormSubmitButton button {
            border-radius: 8px;
            min-height: 2.85rem;
            font-weight: 850;
        }

        .stButton button[kind="primary"],
        .stDownloadButton button,
        .stFormSubmitButton button {
            background: linear-gradient(135deg, #7b4dff, #5b31d6);
            color: #ffffff;
            border: 0;
        }

        .stFileUploader {
            border: 1px dashed #875cff;
            border-radius: 8px;
            background: #fbfaff;
            padding: 0.7rem;
        }

        .stSlider [data-testid="stTickBar"] {
            display: none;
        }

        @media (max-width: 980px) {
            .topbar,
            .top-actions {
                align-items: flex-start;
                flex-direction: column;
            }

            .center-chip {
                display: none;
            }
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


def init_state() -> None:
    defaults = {
        "user": None,
        "processed_image": None,
        "processed_bytes": None,
        "payment_receipt": None,
        "last_signature": None,
    }
    for key, value in defaults.items():
        st.session_state.setdefault(key, value)


def image_to_png_bytes(image: Image.Image) -> bytes:
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


def tune_image(image: Image.Image, edge: int, vibrance: int, smoothing: int) -> Image.Image:
    result = image
    result = ImageEnhance.Color(result).enhance(max(0.2, vibrance / 70))
    result = ImageEnhance.Sharpness(result).enhance(max(0.5, edge / 45))
    if smoothing > 65:
        result = result.filter(ImageFilter.SMOOTH_MORE)
    elif smoothing > 40:
        result = result.filter(ImageFilter.SMOOTH)
    return result


def normalize_style(style: str) -> str:
    return style if style in STYLE_OPTIONS else STYLE_OPTIONS[0]


def sidebar(conn) -> None:
    st.sidebar.markdown('<div class="side-logo">Toonify</div>', unsafe_allow_html=True)
    st.sidebar.markdown('<div class="side-tag">The Art of Cartooning Images</div>', unsafe_allow_html=True)
    st.sidebar.markdown(
        """
        <div class="side-item active">⌂ &nbsp; Dashboard</div>
        <div class="side-item">▧ &nbsp; Cartoonize Image</div>
        <div class="side-item">▧ &nbsp; My Creations</div>
        <div class="side-item">▣ &nbsp; Transactions</div>
        <div class="side-item">♙ &nbsp; Profile</div>
        """,
        unsafe_allow_html=True,
    )

    st.sidebar.markdown("### Account")
    if st.session_state.user:
        st.sidebar.success(f"Hello, {st.session_state.user.name}")
        if st.sidebar.button("Logout", use_container_width=True):
            st.session_state.user = None
            st.session_state.payment_receipt = None
            st.rerun()
    else:
        tab_login, tab_register = st.sidebar.tabs(["Login", "Register"])
        with tab_login:
            email = st.text_input("Email", key="login_email")
            password = st.text_input("Password", type="password", key="login_password")
            if st.button("Login", use_container_width=True):
                user = authenticate_user(conn, email, password)
                if user:
                    st.session_state.user = user
                    st.rerun()
                st.error("Invalid email or password.")
        with tab_register:
            name = st.text_input("Name", key="register_name")
            email = st.text_input("Email", key="register_email")
            password = st.text_input("Password", type="password", key="register_password")
            if st.button("Create account", use_container_width=True):
                try:
                    st.session_state.user = register_user(conn, name, email, password)
                    st.rerun()
                except ValueError as exc:
                    st.error(str(exc))

    st.sidebar.markdown(
        """
        <div class="premium-box">
            <strong>♕ Go Premium ✨</strong>
            Unlock unlimited downloads and premium styles.
        </div>
        """,
        unsafe_allow_html=True,
    )
    st.sidebar.button("Upgrade Now", use_container_width=True)


def render_header() -> None:
    name = st.session_state.user.name if st.session_state.user else "Priya"
    st.markdown(
        f"""
        <div class="topbar">
            <div>
                <h1 class="hero-title">Turn Your Images into Cartoons ✨</h1>
                <div class="hero-copy">Upload an image, choose your favorite style and let AI do the magic!</div>
            </div>
            <div class="top-actions">
                <div class="credit-pill">🪙 &nbsp; 120 Credits</div>
                <div class="credit-pill">🔔</div>
                <div class="credit-pill">Hello, {name}⌄</div>
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def render_style_cards(style: str) -> None:
    icons = {
        "Comic Pop": "🎨",
        "Ink Sketch": "✎",
        "Color Pencil": "✏️",
        "Watercolor Toon": "🖌️",
        "Poster Edge": "⚡",
    }
    cols = st.columns(3, gap="small")
    for index, option in enumerate(("Comic Pop", "Ink Sketch", "Color Pencil")):
        label = STYLE_DETAILS[option][0]
        active = " active" if option == style else ""
        with cols[index]:
            st.markdown(
                f"""
                <div class="mini-card{active}">
                    <div class="style-icon">{icons[option]}</div>
                    <div class="style-name">{label}</div>
                </div>
                """,
                unsafe_allow_html=True,
            )


def payment_section(conn) -> None:
    if not st.session_state.processed_bytes:
        return

    st.write("")
    with st.container(border=True):
        left, middle, right = st.columns([0.42, 0.22, 0.36], gap="medium")
        with left:
            st.markdown(
                """
                <div class="payment-card">
                    <strong>🔒 Download High Quality Image</strong><br>
                    <span style="color:#6b6478;font-size:.9rem">Please complete the payment to download your cartoonized image.</span>
                </div>
                """,
                unsafe_allow_html=True,
            )
        with middle:
            st.markdown('<div style="font-size:.85rem;font-weight:800">Amount</div><div class="amount">₹49.00</div>', unsafe_allow_html=True)
        with right:
            if st.session_state.payment_receipt:
                st.success(f"Paid: {st.session_state.payment_receipt.transaction_id}")
                st.download_button(
                    "Download Image",
                    data=st.session_state.processed_bytes,
                    file_name="toonify-output.png",
                    mime="image/png",
                    use_container_width=True,
                )
            elif not st.session_state.user:
                st.info("Login to proceed to pay.")
            else:
                with st.form("payment_form"):
                    card_name = st.text_input("Card name")
                    card_number = st.text_input("Card number")
                    cvv = st.text_input("CVV", type="password", max_chars=4)
                    submitted = st.form_submit_button("Proceed to Pay", use_container_width=True)
                if submitted:
                    valid, message = validate_demo_payment(card_name, card_number, cvv)
                    if not valid:
                        st.error(message)
                    else:
                        st.session_state.payment_receipt = create_payment(conn, st.session_state.user.id)
                        st.rerun()


def explore_and_recent(uploaded_image: Image.Image | None, result_image: Image.Image | None) -> None:
    left, right = st.columns([0.55, 0.45], gap="large")
    samples = [
        ("Comic Pop", "Bold outlines and vibrant colors."),
        ("Ink Sketch", "Pencil sketch effect with realistic lines."),
        ("Color Pencil", "Soft pencil strokes with light colors."),
    ]
    with left:
        with st.container(border=True):
            st.markdown('<div class="card-title">Explore More Styles</div>', unsafe_allow_html=True)
            cols = st.columns(3, gap="small")
            for col, (title, copy) in zip(cols, samples):
                with col:
                    st.markdown(
                        f"""
                        <div class="gallery-card">
                            <strong>{title}</strong><br>
                            <span style="color:#6b6478;font-size:.82rem">{copy}</span>
                        </div>
                        """,
                        unsafe_allow_html=True,
                    )
    with right:
        with st.container(border=True):
            st.markdown('<div class="card-title">Recent Creations <span style="float:right;color:#6f42e8;font-size:.8rem">View All</span></div>', unsafe_allow_html=True)
            cols = st.columns(4, gap="small")
            for col in cols:
                with col:
                    if result_image:
                        st.image(result_image, use_container_width=True)
                    elif uploaded_image:
                        st.image(uploaded_image, use_container_width=True)
                    else:
                        st.markdown('<div class="gallery-card" style="height:88px;background:#f4f0ff"></div>', unsafe_allow_html=True)


def upload_signature(uploaded, style: str, edge: int, vibrance: int, smoothing: int) -> tuple[str, int, str, int, int, int] | None:
    if uploaded is None:
        return None
    return (uploaded.name, uploaded.size, style, edge, vibrance, smoothing)


def main() -> None:
    css()
    init_state()
    conn = get_connection()
    init_payment_db(conn)
    sidebar(conn)
    render_header()

    controls, preview = st.columns([0.28, 0.72], gap="large")

    uploaded = None
    style = normalize_style(st.session_state.get("style_choice", "Comic Pop"))
    edge = 70
    vibrance = 80
    smoothing = 60

    with controls:
        with st.container(border=True):
            st.markdown('<div class="card-title">1. Upload Image</div>', unsafe_allow_html=True)
            uploaded = st.file_uploader("Click to upload or drag & drop", type=["jpg", "jpeg", "png", "webp"])
            if uploaded:
                st.success(f"{uploaded.name} uploaded")

            st.markdown('<div class="card-title">2. Choose Style</div>', unsafe_allow_html=True)
            style = st.radio(
                "Style",
                STYLE_OPTIONS,
                horizontal=False,
                key="style_choice",
                label_visibility="collapsed",
                format_func=lambda item: STYLE_DETAILS[item][0],
            )
            style = normalize_style(style)
            render_style_cards(style)

            st.markdown('<div class="card-title">3. Adjust Settings</div>', unsafe_allow_html=True)
            edge = st.slider("Edge Intensity", 0, 100, 70)
            vibrance = st.slider("Color Vibrance", 0, 100, 80)
            smoothing = st.slider("Smoothing", 0, 100, 60)
            generate = st.button("🎨 Cartoonize Image", type="primary", use_container_width=True, disabled=uploaded is None)

    image = None
    result = st.session_state.processed_image
    if uploaded:
        image = Image.open(uploaded).convert("RGB")
        signature = upload_signature(uploaded, style, edge, vibrance, smoothing)
        if generate or signature != st.session_state.last_signature:
            with st.spinner("Cartoonizing image..."):
                result = tune_image(apply_style(image, style), edge, vibrance, smoothing)
                st.session_state.processed_image = result
                st.session_state.processed_bytes = image_to_png_bytes(result)
                st.session_state.payment_receipt = None
                st.session_state.last_signature = signature

    with preview:
        with st.container(border=True):
            if image and result:
                top_left, mid, top_right = st.columns([0.49, 0.02, 0.49], gap="small")
                with top_left:
                    st.markdown('<div class="image-head">🖼️ Original Image</div>', unsafe_allow_html=True)
                    st.image(image, use_container_width=True)
                with mid:
                    st.markdown('<div class="center-chip">◀▶</div>', unsafe_allow_html=True)
                with top_right:
                    st.markdown('<div class="image-head">🌄 Cartoonized Image</div>', unsafe_allow_html=True)
                    st.image(result, use_container_width=True)
                st.caption("Preview your cartoonized image. Download it after payment.")
                b1, b2 = st.columns([0.2, 0.8])
                with b1:
                    if st.button("↻ Reset", use_container_width=True):
                        st.session_state.processed_image = None
                        st.session_state.processed_bytes = None
                        st.session_state.last_signature = None
                        st.rerun()
                with b2:
                    st.download_button(
                        "⬇ Download Preview",
                        data=st.session_state.processed_bytes,
                        file_name="toonify-preview.png",
                        mime="image/png",
                        use_container_width=True,
                    )
            else:
                st.markdown(
                    """
                    <div class="empty-preview">
                        <div>
                            <strong>Upload a photo to see the premium cartoon result.</strong><br>
                            <span style="color:#6b6478">The original and cartoonized image will appear here.</span>
                        </div>
                    </div>
                    """,
                    unsafe_allow_html=True,
                )

    payment_section(conn)
    explore_and_recent(image, result)


if __name__ == "__main__":
    main()
