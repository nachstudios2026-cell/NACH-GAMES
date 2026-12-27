# NACH GAMES

منصة ألعاب متصفح عربية من NACH STUDIOS، بتصميم متجاوب للهاتف والحاسوب.

## الموجود حالياً

- واجهة عربية RTL بتصميم داكن ولمسات صفراء.
- بحث وتصنيفات ومفضلة محفوظة محلياً في المتصفح.
- ألعاب أصلية تعمل داخل الموقع: إكس أو، اختبار الذاكرة، سرعة الاستجابة، 2048، وركلة الجزاء.
- روابط إلى CrazyGames وitch.io وY8 لفتح الألعاب على مواقعها الرسمية.
- إعداد نشر تلقائي عبر GitHub Actions وGitHub Pages.

## تشغيل الموقع

لا يحتاج المشروع إلى تثبيت حزم أو بناء محلي. افتح `index.html` أو انشر محتويات الفرع `main` عبر GitHub Pages.

### إعداد GitHub Pages لأول مرة

1. افتح Settings ثم Pages في المستودع.
2. تحت Build and deployment اختر Source: GitHub Actions.
3. انتظر انتهاء سير العمل `Deploy NACH GAMES to GitHub Pages` في تبويب Actions.
4. سيظهر رابط الموقع في Settings → Pages.

## إضافة لعبة جديدة

أضف بيانات البطاقة إلى مصفوفة الألعاب في `assets/app.js`. الألعاب الخارجية تُضاف كرابط رسمي فقط ما لم تسمح شروط الناشر صراحة بالتضمين. يمكن استضافة الألعاب مفتوحة المصدر فقط عندما تسمح رخصتها بإعادة التوزيع، مع الاحتفاظ بإشعارات الحقوق والرخصة.

## الحقوق والسلامة

لا يقوم NACH GAMES بنسخ ملفات ألعاب من مواقع أخرى أو تجاوز الحماية أو شروط الاستخدام. الروابط الخارجية تفتح على المواقع الأصلية. الألعاب الخمس المضمنة في هذا الإصدار تجارب صغيرة أصلية للمنصة.

© NACH STUDIOS


## مجتمع NACH وإرسال الألعاب

- يستطيع الزوار البحث عن ألعاب HTML5 في itch.io ومستودعات GitHub المفتوحة المصدر من قسم «اكتشف وشارك».
- إرسال الألعاب يتم عبر GitHub Issue Form داخل المستودع.
- كل إرسال يحتاج رابط تجربة، ومصدر اللعبة، ورخصة أو إذن واضح. لا تُنشر المشاركات تلقائياً.
- لا نستضيف ملفات لعبة إلا بعد مراجعة الرخصة، والاعتمادات، والأمان، وملاءمة الهاتف.
- لا نعدّ مستويات اللعبة الواحدة ألعاباً مستقلة.


## NACH GAMES Developer Partnerships

- Partnership landing page: `partners.html`.
- Two intake routes: individual game submissions and studio/network partnership inquiries through GitHub Issue Forms.
- Full attribution is required: original game title, developer/studio name, official website, and original game page.
- No copying, hosting, monetization, exclusivity, or distribution rights without explicit permission or a license that clearly allows the intended use.
- Default partnership position is non-exclusive; revenue shares and payment terms require a separate written agreement before monetization.
- Prospective networks: GamePix publisher program and GameFlare publisher program. These are targets for inquiry only; no partnership is currently confirmed.


## Priority outreach targets

1. **GamePix Publisher Affiliate Program** — supports direct embedding, JSON API, and white-label portals; ask about publisher eligibility, attribution display, approved territories, ad setup, revenue share, and whether a new portal can join before it has substantial traffic. Official page: https://partners.gamepix.com/publishers
2. **GameFlare Publisher Program** — offers revenue share but says publisher share is only for established websites with quality game traffic. Its terms say only pages with an official Embed button may be iframed, game files must not be run from the publisher's own server, and monetization of uploaded games requires the uploader to be at least 18. Treat this as a later-stage target; do not create a monetization account if age requirements are not met. Official page: https://distribution.gameflare.com/publishers/ and terms: https://www.gameflare.com/terms-of-service/

No outreach has been sent and no partnership is confirmed. All first contact must ask for terms; no account setup, SDK integration, ad activation, or acceptance of contract terms without the owner's explicit review and approval.
