# CV timeline / CV хронология — version 3

## English

**Open:** Extract the ZIP and double-click `index.html`. It is a single self-contained file: all content, styles, translations, and JavaScript are embedded. It works without a local server, installation, login, internet connection, or additional files. Publication links open their external publisher or PDF pages and need internet access.

**Add to your website:** Upload `index.html` into a folder such as `CV/`, or rename it to `CVTimeline.html` and upload it beside your existing pages. Link to that file from your navigation. It works in a GitHub Pages repository subfolder. Do not overwrite your existing homepage unless you intend to replace it. No dependency on the hosted demonstration site is included.

**Views:** Timeline, Publications, Students, Projects, Events. The timeline opens with all years and all dated records selected, plus current work. It includes the Branching, Metro, and Chronicle layouts. Search covers titles, student names, faculty numbers, authors, and DOIs. Degree and status filters identify bachelor’s, master’s, reviewed, and ongoing thesis records. In Publications, choose “Uploaded list (14)” to isolate the papers in the supplied list.

**Presentation:** Select Present. Use the left/right keys, Page Up/Down, Home/End, and Escape. The selection follows your current timeline filters. A final “Current activities” slide lists ongoing theses. Publication buttons open external pages; they do not launch an embedded PDF viewer.

**Print:** Print CV generates a factual CV with experience, projects, publications, thesis supervision, teaching, and events, in the selected interface language. The browser can save it as PDF.

**Language:** BG and EN translate navigation, labels, statuses, dates, role descriptions, and project summaries. Publication titles, thesis titles, original student names, author lists, and proper event names retain their original forms. Thesis summaries are available in both languages. The language can also be selected with `?lang=bg` or `?lang=en` before the fragment in the page URL.

**Content:** 25 publication records from the preceding version, including all 14 papers in the supplied publication list. All 14 supplied papers have DOI links. Overall, 21 records use DOI links and four use publisher-hosted PDFs; papers without a DOI also have a Google Scholar title-search link. The earlier 11 publications have been retained. No uncertain journal metrics or candidate-scoring calculations were copied into the website.

**Past students:** The reviews document 12 supervised theses: nine bachelor’s and three master’s, grouped under academic years 2023–2024, 2024–2025, and 2025–2026. Exact timeline dates are the supervisor-review dates, not presumed defence dates. The student summary’s 2023/2024/2025 groupings correspond to the starting years of those academic-year folders. The two records for Владислав Антониев Николов are separate bachelor’s and master’s theses, with different faculty numbers and topics. Student grades, recommendations about reviewers, signatures, and full review documents are excluded.

**Current students:** All four screenshot entries are included. The supervisor confirmed that all four are bachelor’s students. They are tagged Bachelor’s / In progress. Their individual programme and defence dates were not supplied, so those are not inferred.

**Sources:** Uploaded publication list, thesis-supervision summary, twelve supervisor reviews, and the supplied current-topic screenshot. The older university-profile metadata and CV entries have been retained. Source identifiers and date precision are visible in record details. Activities without dates remain in Events and are excluded from the dated timeline. Supplied Facebook URLs are included as direct external links; the website does not embed or scrape Facebook. Event and project metadata use official sources where available, with personal roles and dates supplied by the owner.

**Version 3:** PhD precedes the Assistant appointment when sorting year-only 2022 records. The Details control is a plain SVG plus without a circle. Added a Projects list and timeline category (five project/programme records). Expanded activities include CompSysTech 2024/2025/2026, the game development club, the ACROSS hackathon, the Shumen educational game competition, BIP, the Girona seasonal school, the Ruse AI hackathon jury, and two separate school teaching years.

**Evidence and date precision:** CompSysTech 2024 and 2026 committee membership is confirmed in the official records. CompSysTech 2025 is recorded as organisational assistance based on the participant’s statement; the published committee does not list him. The 2026 programme also names him as session Scientific Secretary for C and D; the CV wording follows his description of practical support. None of these activity records claims a paper presentation. Shumen is an advisory role, while ACROSS second place is a competing-team role. The club start is approximately January 2025, recalled by the founder; the department independently records a club showcase on 21 May 2025. The first Young Scientists programme’s personal participation years remain unspecified: its timeline card explicitly shows the programme window 2018–2021 and uses a `timelineAnchor` only for positioning. It does not claim a personal start in 2018. The other programme participation is 2023. Project-wide dates are separated from personal participation dates. Academic-year teaching entries retain 2022–2023 and 2023–2024 without fabricated days. Record details contain supporting links and short source notes.

**Edit:** The ZIP includes `src/content.json`, `src/i18n.json`, `src/index.template.html`, `src/styles.css`, and `src/app.js`. All factual records are in `content.json`. A record date may be a year (`2026`), month (`2026-07`), exact date (`2026-06-04`), or `null`. A current student has `status: "ongoing"`, `date: null`, and an `asOf` date; no defence date is inferred.

**Rebuild:** Run `python build.py` from the extracted ZIP. It uses only Python’s standard library. It regenerates `dist/index.html` and updates the existing root `index.html`. In the development repository the equivalent command is `python3 scripts/build.py`. To export another ZIP and standalone HTML, add `--exports PATH_TO_OUTPUT_DIRECTORY`.

## Български

**Отваряне:** Разархивирайте ZIP файла и отворете `index.html` в браузър. Всички данни, стилове, преводи и скриптове са включени в този единствен файл. Не са необходими сървър, инсталация, регистрация или интернет. Външните връзки към публикации изискват интернет.

**Качване във Вашия сайт:** Поставете файла в папка `CV/` или го преименувайте например на `CVTimeline.html` и добавете връзка към него. Файлът работи и в подпапка на GitHub Pages. Няма зависимост от демонстрационния хостинг.

**Използване:** Изберете хронология, публикации, дипломанти, проекти или събития. Хронологията показва всички години по подразбиране. Използвайте търсене, година, степен и статус за ограничаване на записите. В изгледа за публикации филтърът „Предоставеният списък (14)“ показва само публикациите от изпратения документ.

**Презентация и печат:** „Презентация“ използва избраните записи. Навигация: клавиши наляво/надясно, Page Up/Down, Home/End; изход: Escape. „Печат на CV“ създава стандартен текстов вариант на избрания език, който може да се запази като PDF.

**Данни:** Включени са 25 публикации, сред които всичките 14 от предоставения списък. Дванадесетте отзива са за девет бакалавърски и три магистърски дипломни работи. Включени са и четиримата текущи дипломанти от изображението, потвърдени като бакалаври и отбелязани „В процес на разработване“. Датите са дати на отзивите, а не предполагаеми дати на защита. Учебните години са запазени според папките с отзивите. Оригиналните заглавия и собствените имена не се превеждат; интерфейсът и кратките описания са двуезични. Събитията без уточнени дати са в отделния списък.

**Версия 3:** Поправена е последователността „доктор → асистент“ и е премахнат кръгът около знака плюс. Добавени са пет проекта/програми, организационното участие в CompSysTech, клубът за игри, състезанията, BIP, школата в Жирона, участие в жури и двете учебни години в МГ „Баба Тонка“. Ролите са посочени отделно. Членството в организационния комитет на CompSysTech е потвърдено за 2024 и 2026 г.; 2025 г. е описана като организационна помощ по предоставени лични данни. Началото на клуба е приблизително — януари 2025 г. Периодът 2018–2021 г. се отнася до първата програма „Млади учени и постдокторанти“, а не до неуточнения личен период на участие. Източниците и бележките за точността са в подробностите на записите.

**Редакция:** Променете `src/content.json`. За обновяване на самостоятелния HTML файл изпълнете `python build.py`. Не се инсталират допълнителни библиотеки.
