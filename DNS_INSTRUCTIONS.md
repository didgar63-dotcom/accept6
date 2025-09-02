# تنظیم DNS برای Deliverability (SendGrid)
- SPF: TXT ریشه‌ی دامنه → `v=spf1 include:sendgrid.net ~all`
- DKIM: CNAMEهایی که SendGrid ارائه می‌دهد اضافه کنید.
- DMARC: `_dmarc` TXT → `v=DMARC1; p=none; rua=mailto:dmarc@your-domain; ruf=mailto:dmarc@your-domain; fo=1; sp=none;`
