from aiogram import Router
from aiogram.filters import CommandStart, Command
from aiogram.types import Message, InlineKeyboardMarkup, InlineKeyboardButton, WebAppInfo
from bot.config import get_bot_settings

router = Router()
settings = get_bot_settings()

# ──────────────────────────────────────────────
# /start — Rich welcome with inline Web App button
# ──────────────────────────────────────────────
WELCOME_MESSAGE = (
    "👋 <b>Xush kelibsiz Study&amp;Teach ga!</b>\n\n"
    "🎓 Bizning platforma orqali siz:\n"
    "  • <b>Tajribali o'qituvchilarni</b> toping\n"
    "  • Matematika, Ingliz tili, Fizika, IT va boshqalar\n"
    "  • Reyting, narx va fikrlarni ko'ring\n"
    "  • Telegram orqali bevosita bog'laning\n\n"
    "━━━━━━━━━━━━━━━━━━━━━\n"
    "👇 <b>Boshlamoqchi bo'lsangiz:</b>"
)

HELP_MESSAGE = (
    "📚 <b>Study&amp;Teach — Yordam</b>\n\n"
    "<b>Nima qila olasiz:</b>\n"
    "  • O'qituvchilarni fan bo'yicha filtrlash\n"
    "  • Ismi yoki fani bo'yicha qidirish\n"
    "  • Profil va reyting ko'rish\n"
    "  • Telegram orqali bog'lanish\n\n"
    "<b>Buyruqlar:</b>\n"
    "  /start — Ilovani ochish\n"
    "  /help — Ushbu xabar\n\n"
    "━━━━━━━━━━━━━━━━━━━━━\n"
    "❓ Savollar bo'lsa, adminga murojaat qiling."
)


def build_keyboard() -> InlineKeyboardMarkup:
    """
    Build the appropriate keyboard.
    Telegram only allows HTTPS Web App URLs — fall back to a plain URL button
    if the configured WEBAPP_URL is not HTTPS (e.g. local development).
    """
    url = settings.WEBAPP_URL.rstrip("/")
    if url.startswith("https://"):
        button = InlineKeyboardButton(
            text="🎓 Study&Teach ni ochish",
            web_app=WebAppInfo(url=url),
        )
    else:
        # Local dev: send as a regular URL button (opens in browser)
        button = InlineKeyboardButton(
            text="🎓 Study&Teach ni ochish",
            url=url,
        )
    return InlineKeyboardMarkup(inline_keyboard=[[button]])


@router.message(CommandStart())
async def handle_start(message: Message):
    keyboard = build_keyboard()
    await message.answer(
        WELCOME_MESSAGE,
        reply_markup=keyboard,
        parse_mode="HTML",
    )


@router.message(Command("help"))
async def handle_help(message: Message):
    await message.answer(
        HELP_MESSAGE,
        parse_mode="HTML",
    )

