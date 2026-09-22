import asyncio
import logging
import sys
import os

# Ensure bot can locate its package
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from aiogram import Bot, Dispatcher
from bot.config import get_bot_settings
from bot.handlers import router

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)


async def main():
    settings = get_bot_settings()

    if not settings.BOT_TOKEN:
        logger.error("❌ BOT_TOKEN is not set in environment or .env! Please configure your Telegram bot token.")
        print("\n[Configuration Notice] BOT_TOKEN is empty. Set BOT_TOKEN in .env to connect with Telegram BotFather.\n")
        return

    bot = Bot(token=settings.BOT_TOKEN)
    dp = Dispatcher()
    dp.include_router(router)

    logger.info(f"🚀 Starting Study&Teach Telegram Bot. Web App URL: {settings.WEBAPP_URL}")
    try:
        await dp.start_polling(bot)
    finally:
        await bot.session.close()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except (KeyboardInterrupt, SystemExit):
        logger.info("Bot stopped.")
