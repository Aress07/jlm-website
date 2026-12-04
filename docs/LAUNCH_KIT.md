# Launch kit (T4.7)

Everything needed to announce the prototype. Posting on JLM's social accounts is the board's job: nothing here has been published.

Every figure below comes from the 2026 annual report, as loaded in `content/seed/stats.json`. Do not add others without a source (CLAUDE.md, "never invent JLM facts").

## Files

| File | Use |
| --- | --- |
| `docs/launch-kit/qr-id-card.png` | QR code, 1024 px, for social posts and slides |
| `docs/launch-kit/qr-id-card.svg` | Same QR as vector, for print at any size |
| https://jlm-website-lilac.vercel.app/fr/id/print | Printable A6 ID card (front: logo, name, QR; back: contacts). Print from the browser at 100 % scale on A6, or two per A5 sheet. |

The QR opens https://jlm-website-lilac.vercel.app/fr/id. If the address changes (for example a domain is bought), run `node scripts/make-qr.mjs https://new-address` and reprint.

Before printing: scan the QR with three different phones, and check that contacts appear on the back of the card. They stay hidden until set in the admin (Réglages) or in the hosting environment variables.

## Announcement, French (reference text)

> **Le nouveau site de JLM ENSAM Casablanca est en ligne (version prototype).**
>
> Depuis 2014, l'association humanitaire étudiante de l'ENSAM Casablanca agit en solidarité, environnement et entrepreneuriat social. En 2026 : 11 986 bénéficiaires, 7 256 km parcourus, 135 membres actifs et 9 projets dans 3 pôles.
>
> Sur le site : nos projets et nos plateformes, nos actualités, et la possibilité de soutenir une campagne.
>
> Scannez le QR code ou rendez-vous sur jlm-website-lilac.vercel.app
>
> *Ce qu'on transmet reste.*

Note for the post: this is a prototype. Card payments are in test mode and take no money; say so if a campaign is promoted.

## Announcement, Arabic (draft, needs native review)

> **الموقع الجديد لجمعية JLM ENSAM الدار البيضاء متاح الآن (نسخة تجريبية).**
>
> منذ 2014، تعمل الجمعية الإنسانية الطلابية بالمدرسة الوطنية العليا للفنون والمهن بالدار البيضاء في مجالات التضامن والبيئة وريادة الأعمال الاجتماعية. في 2026: 11986 مستفيدا، 7256 كلم، 135 عضوا نشيطا و9 مشاريع ضمن 3 أقطاب.
>
> امسحوا رمز QR أو زوروا jlm-website-lilac.vercel.app

## Announcement, English (draft, needs native review)

> **JLM ENSAM Casablanca's new website is live (prototype).**
>
> Since 2014, the student humanitarian association of ENSAM Casablanca has worked on solidarity, the environment and social entrepreneurship. In 2026: 11,986 beneficiaries, 7,256 km travelled, 135 active members and 9 projects across 3 pôles.
>
> Scan the QR code or visit jlm-website-lilac.vercel.app

## Checklist before posting

- [ ] The board approves the text and the figures.
- [ ] A native reader checks the Arabic and English versions.
- [ ] The QR opens the ID card on three phones (iPhone, Android, one more).
- [ ] Contact details are set, so the ID card and contact page are not empty.
- [ ] The demo campaign (Ramadan 2027) is clearly labelled as a demonstration, or unpublished.
- [ ] Photos used in the post have consent (OPEN_QUESTIONS #7).
