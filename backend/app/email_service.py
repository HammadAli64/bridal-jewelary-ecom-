import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.config import get_settings

settings = get_settings()


async def send_email(to: str, subject: str, body_html: str, body_text: str | None = None):
    if not settings.smtp_user or not settings.smtp_password:
        print(f"[Email not configured] Would send to {to}: {subject}")
        return
    message = MIMEMultipart("alternative")
    message["Subject"] = subject
    message["From"] = settings.smtp_from
    message["To"] = to
    message.attach(MIMEText(body_text or body_html.replace("<br>", "\n").replace("</p>", "\n"), "plain"))
    message.attach(MIMEText(body_html, "html"))
    try:
        await aiosmtplib.send(
            message,
            hostname=settings.smtp_host,
            port=settings.smtp_port,
    username=settings.smtp_user,
            password=settings.smtp_password,
            start_tls=True,
        )
    except Exception as e:
        print(f"Email send error: {e}")


async def send_order_confirmation_customer(email: str, order_number: str, total: float):
    subject = f"Order Confirmation - #{order_number}"
    body = f"""
    <html><body style="font-family: sans-serif;">
    <h2>Thank you for your order!</h2>
    <p>Your order <strong>#{order_number}</strong> has been received.</p>
    <p><strong>Total: ${total:.2f}</strong></p>
    <p>You will receive your order within <strong>7–8 business days</strong>.</p>
    <p>If you have any questions, please contact us.</p>
    <p>— Bridal Jewelry</p>
    </body></html>
    """
    await send_email(email, subject, body)


async def send_order_notification_admin(order_number: str, total: float, shipping_name: str, items_summary: str):
    admin_email = settings.smtp_user  # or add ADMIN_EMAIL in config
    subject = f"New Order #{order_number}"
    body = f"""
    <html><body style="font-family: sans-serif;">
    <h2>New order received</h2>
    <p><strong>Order #:</strong> {order_number}</p>
    <p><strong>Customer:</strong> {shipping_name}</p>
    <p><strong>Total:</strong> ${total:.2f}</p>
    <p><strong>Items:</strong></p>
    <pre>{items_summary}</pre>
    </body></html>
    """
    if admin_email:
        await send_email(admin_email, subject, body)
