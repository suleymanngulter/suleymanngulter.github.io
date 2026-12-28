import { educationDates, experienceDates } from "./cv-dates";

export type Locale = "tr" | "en";
export type { DateRange } from "./dates";
export { formatDateRange } from "./dates";

export const translations = {
  tr: {
    nav: {
      about: "Hakkımda",
      education: "Eğitim",
      experience: "Deneyim",
      skills: "Beceriler",
      projects: "Projeler",
      contact: "İletişim",
    },
    hero: {
      hello: "Merhaba, ben",
      tagline:
        "Yazılım mühendisi: Node.js, TypeScript, NestJS, PostgreSQL ve AI & Search",
      getInTouch: "İletişime Geç",
    },
    journey: {
      scrollHint: "Kaydır",
      searchMap: { query: "kırmızı", near: ["elma", "araba", "çilek"] },
      chapters: [
        {
          index: "01 — Backend",
          title: "API'ler ve servisler",
          text: "Node.js, TypeScript ve NestJS ile REST API'ler; Clean Architecture ve mikroservis tasarımı.",
        },
        {
          index: "02 — Veri",
          title: "Veri katmanı ve kuyruklar",
          text: "PostgreSQL ve MySQL ile şema tasarımı; kuyruk tabanlı asenkron iş akışları.",
        },
        {
          index: "03 — AI & Search",
          title: "Anlamla arama",
          text: "Embedding, pgvector retrieval ve cross-encoder reranking ile arama pipeline'ları.",
        },
        {
          index: "04 — Kalite",
          title: "Test ve yayına alma",
          text: "Unit ve integration testleri GitHub Actions'ta her push'ta çalışır; testten geçmeyen kod yayına çıkmaz.",
        },
        {
          index: "05 — Docker",
          title: "Konteynerler",
          text: "Servislerimizi Docker konteynerleri olarak paketleyip yayına alıyoruz; geliştirmede, testte ve canlıda aynı imaj çalışıyor.",
        },
        {
          index: "06 — Açık kaynak",
          title: "İncelenmiş kod",
          text: "Açık kaynak projelere katkılar; yapay zekâ araçlarıyla üretilen kodu yayına almadan önce tasarım, test ve davranış açısından inceleme.",
        },
      ],
    },
    about: {
      title: "Hakkımda",
      text: "Backend geliştirme alanında çalışan yazılım mühendisi. Node.js, TypeScript ve NestJS ile API geliştirme, PostgreSQL ve MySQL ile veri katmanını tasarlama, kuyruk tabanlı asenkron iş akışlarını yönetme. Embedding, pgvector ve reranking ile arama pipeline'ları geliştirme. Servisleri unit ve integration testleriyle doğrulama ve Docker ile yayına alma. Yapay zekâ kodlama araçlarıyla geliştirme; üretilen kodu yayına almadan önce tasarım, test ve davranış açısından inceleme.",
    },
    education: {
      title: "Eğitim",
      gpa: "GNO",
      items: [
        {
          school: "Düzce Üniversitesi",
          dateRange: educationDates.duzce,
          program: "Bilgisayar Mühendisliği",
          gpa: "3.23",
          extra: null as string | null,
        },
        {
          school: "Dumlupınar Üniversitesi",
          dateRange: educationDates.dumlupinar,
          program: "Bilgisayar Mühendisliği Hazırlık Sınıfı",
          gpa: "3.01",
          extra: "Pearson B1 İngilizce Sertifikası",
        },
        {
          school: "Karamürsel Anadolu Lisesi",
          dateRange: educationDates.karamursel,
          program: "",
          gpa: "",
          extra: null as string | null,
        },
      ],
    },
    experience: {
      title: "Deneyim",
      projectLink: "Proje linki",
      items: [
        {
          title: "Yazılım Mühendisi",
          dateRange: experienceDates.yukatech,
          org: "Yukatech Bilişim A.Ş.",
          highlights: [
            "Node.js, TypeScript ve NestJS ile backend servisleri ve REST API geliştirme; servisleri Clean Architecture ile yapılandırma.",
            "RabbitMQ ile servisler arası asenkron iletişimi yönetme; caching ve rate limiting için Redis kullanma.",
            "PostgreSQL ve MySQL ile veri modelleme; JWT ve rol kontrolleriyle yetkilendirme.",
            "GitLab CI'da unit ve integration testleri; Docker Compose ile servisleri çalıştırma.",
          ],
          link: null as string | null,
        },
        {
          title: "Girişimci — SATaiLITE",
          dateRange: experienceDates.satailite,
          org: "Girişimcilik Maratonu, Düzce Teknopark",
          highlights: [
            "Uydu görüntüleri, geçmiş sel kayıtları ve meteorolojik verileri birleştiren yapay zekâ destekli bir sel riski tespit konsepti geliştirdik; Düzce Teknopark'ta finalist olduk.",
            "Su/yüzey analizi için NDWI ve SAR verilerine dayalı teknik yaklaşımı tasarladım; segmentasyon ve değişim tespiti için CNN, LSTM ve ResNet modelleri planlandı.",
          ],
          link: "https://github.com/suleymanngulter/SATaiLITE-StartUp" as string | null,
        },
        {
          title: "Hackathon Koordinatörü",
          dateRange: experienceDates.gdg,
          org: "GDG On Campus Düzce Üniversitesi",
          highlights: [
            "Ekip kurulumu ve koordinasyonundan sorumluydum; mülakatları öğrenme becerisi, iş birliği ve teknik yetkinliği ölçecek şekilde yeniden düzenledim.",
            "Hackathon operasyonunu planladım, görev dağılımını yaptım; etkinlik yürütme ve kriz yönetiminde görev aldım.",
          ],
          link: null as string | null,
        },
        {
          title: "Backend Geliştirici Stajyeri",
          dateRange: experienceDates.tersan,
          org: "Tersan Tersanesi",
          highlights: [
            "ERP servisleri üzerinde .NET Core ile backend geliştirme yaptım; REST API'ler ve SOAP entegrasyonlarıyla çalıştım.",
            "Katmanlı mimari ve Entity Framework ile veri erişimi, Docker ile containerization üzerinde çalıştım.",
          ],
          link: null as string | null,
        },
        {
          title: "Mobil Geliştirici Stajyeri",
          dateRange: experienceDates.tba,
          org: "TBA Akademi",
          highlights: [
            "Flutter ve Dart ile platformlar arası bir kütüphane otomasyonu uygulaması geliştirdim.",
            "Kitap listeleme, arama ve yönetim ekranlarını yeniden kullanılabilir widget'larla geliştirdim.",
          ],
          link: null as string | null,
        },
        {
          title: "Girişimci — TarlaBot",
          dateRange: experienceDates.tarlabot,
          org: "Girişimcilik Maratonu, Düzce Teknopark",
          highlights: [
            "Finalist olan insansız tarım aracı girişiminde sistem konseptini ve mobil arayüz prototipini tasarladım.",
            "Gereksinim analizi, ürün konumlandırma, iş modeli ve jüri sunumunda görev aldım.",
          ],
          link: "https://github.com/suleymanngulter/TarlaBotStartUp" as string | null,
        },
      ],
    },
    skills: {
      title: "Beceriler",
      categories: [
        {
          name: "Backend",
          items: [
            "Node.js",
            "TypeScript",
            "NestJS",
            "Express.js",
            "Go",
            "C#",
            "ASP.NET Core",
            ".NET Core",
            "Python",
            "FastAPI",
            "Rust",
            "REST APIs",
            "Clean Architecture",
            "Multitier Architecture",
            "Microservices",
          ],
        },
        {
          name: "Data",
          items: [
            "PostgreSQL",
            "pgvector",
            "MySQL",
            "MSSQL",
            "MongoDB",
            "Redis",
            "TimescaleDB",
            "Prisma",
            "TypeORM",
            "Entity Framework Core",
            "Entity Framework",
            "SQLAlchemy",
            "S3",
            "Apache DataFusion",
            "Polars",
            "Parquet",
          ],
        },
        {
          name: "AI & Search",
          items: [
            "RAG",
            "LLM Fine-tuning",
            "Similarity Metrics",
            "Embeddings (BGE-M3)",
            "Cross-encoder Reranking",
            "Ollama",
            "Gemini",
            "ChromaDB",
            "Langfuse",
            "OpenTelemetry",
            "PyTorch",
            "Transformers",
          ],
        },
        {
          name: "Messaging & Delivery",
          items: [
            "RabbitMQ",
            "BullMQ",
            "pg-boss",
            "Docker",
            "Docker Compose",
            "GitLab CI",
            "Prometheus",
            "Grafana",
          ],
        },
        {
          name: "Mobil",
          items: [
            "Flutter",
            "React-Native",
          ],
        },
        {
          name: "Soft Skills",
          items: [
            "Management",
            "Organization",
            "Innovative Thinking",
            "Teamwork",
          ],
        },
      ],
    },
    openSource: {
      label: "Açık Kaynak",
      viewPr: "PR'ı gör",
      items: [
        {
          title: "JSONBench: Apache DataFusion",
          repo: "ClickHouse/ClickBench",
          number: 3573,
          date: { start: { month: 11, year: 2026 } },
          description:
            "ClickHouse'un JSON analitik benchmark'ına Apache DataFusion desteği: Bluesky NDJSON verisini Zstd ile sıkıştırılmış Parquet parçalarına yükleyen bir Rust programı.",
          tech: ["Rust", "Apache DataFusion", "Parquet"],
          url: "https://github.com/ClickHouse/ClickBench/pull/3573",
        },
        {
          title: "JSONBench: Polars",
          repo: "ClickHouse/ClickBench",
          number: 3572,
          date: { start: { month: 11, year: 2026 } },
          description:
            "Aynı benchmark'a Polars desteği: hafif bir Python HTTP sorgu sunucusu ve streaming execution.",
          tech: ["Python", "Polars"],
          url: "https://github.com/ClickHouse/ClickBench/pull/3572",
        },
        {
          title: "pg_deltax güncellemesi",
          repo: "ClickHouse/ClickBench",
          number: 3649,
          date: { start: { month: 12, year: 2026 } },
          description:
            "pg_deltax PostgreSQL eklentisini sabit bir upstream commit'e güncelleme; x86_64 üzerinde hazır derlenmiş AlmaLinux 9 RPM konteyneriyle çalıştırma.",
          tech: ["PostgreSQL", "Docker", "RPM"],
          url: "https://github.com/ClickHouse/ClickBench/pull/3649",
        },
        {
          title: "Apache Doris: 1 milyar satırlık yükleme",
          repo: "ClickHouse/ClickBench",
          number: 4454,
          date: { start: { month: 12, year: 2026 } },
          description:
            "Doris'in 1 milyar satırı tek bir INSERT ile yüklerken bellek sınırına takılmasını çözen düzeltme: dosyalar en fazla 16 GiB'lık gruplara bölünüp her grup ayrı bir INSERT ile yükleniyor.",
          tech: ["Apache Doris", "Bash", "SQL"],
          url: "https://github.com/ClickHouse/ClickBench/pull/4454",
        },
        {
          title: "VeloDB: 100 GiB üstü dosyayı parça parça yükleme",
          repo: "ClickHouse/ClickBench",
          number: 4453,
          date: { start: { month: 12, year: 2026 } },
          description:
            "VeloDB'nin 100 GiB'lık stream load sınırını aşan dosyayı sessizce reddetmesine karşı düzeltme: dosya satır sonlarından 25 GiB'lık parçalara bölünüp ayrı ayrı yükleniyor ve her yüklemenin cevabı kontrol ediliyor.",
          tech: ["VeloDB", "Apache Doris", "Bash"],
          url: "https://github.com/ClickHouse/ClickBench/pull/4453",
        },
      ],
    },
    projects: {
      title: "Projeler",
      viewOnGitHub: "GitHub'da gör",
      items: [
        {
          title: "Kumsal Restoran — Mikroservis Web Uygulaması",
          description:
            "Express.js ve TypeScript ile API gateway, auth, restaurant, order ve kitchen servisleri; Go ile newsletter servisi. Servisler arası event'ler için RabbitMQ ve transactional outbox, her servis için ayrı PostgreSQL veritabanı, katalog için CQRS; Prometheus ve Grafana ile monitoring.",
          tech: ["TypeScript", "Go", "RabbitMQ", "PostgreSQL", "Redis", "Docker"],
          github: "https://github.com/suleymanngulter/Restoran-Uygulamasi",
        },
        {
          title: "NeuroPDF — Yapay Zekâ Destekli PDF Çalışma Alanı",
          description:
            "Bitirme projesi. Otonom araç yönlendirme, RAG, kalıcı konuşma belleği ve tarayıcı tarafında PDF işlemleri. Sohbet geçmişi için PostgreSQL, arka plan işleri için Redis/Celery, erişim ve üretim için ChromaDB ve Gemini/Ollama.",
          tech: ["Next.js", "FastAPI", "PostgreSQL", "Redis", "ChromaDB"],
          github: "https://github.com/BM-NeuroPDF/NeuroPDF",
        },
        {
          title: "AsistanBro — VS Code Yapay Zekâ Kodlama Asistanı",
          description:
            "Gizlilik öncelikli, yerel çalışan bir kodlama asistanı; FastAPI destekli bir TypeScript VS Code eklentisi. ChromaDB ile semantic caching, SQLite ile kullanım/maliyet takibi; Groq, Gemini ve OpenRouter arasında circuit breaker ile failover routing.",
          tech: ["TypeScript", "Python", "FastAPI", "ChromaDB", "Docker"],
          github: "https://github.com/suleymanngulter/asistanbro",
        },
        {
          title: "StudentMarket — Öğrenci Pazaryeri Mobil Uygulaması",
          description:
            "React Native/Expo ile geliştirilmiş bir öğrenci pazaryeri. Modüler FastAPI backend, PostgreSQL/Supabase veri katmanı; gerçek zamanlı sohbet için WebSocket ve Redis Pub/Sub, asenkron görevler için Celery.",
          tech: ["React Native", "FastAPI", "PostgreSQL", "Redis", "Celery"],
          github: null,
        },
        {
          title: "Borsa MCP Asistanı — Portföy Takibi için MCP Sunucusu",
          description:
            "Portföy araçları sunan bir Python/FastMCP sunucusu. Piyasa verisi için yfinance ve TEFAS, takip listesi ve geçmiş için SQLite, analiz için Gemini; scheduled SMTP/Telegram bildirimleri ve FastAPI REST arayüzü.",
          tech: ["Python", "FastMCP", "FastAPI", "SQLite", "Gemini"],
          github: "https://github.com/suleymanngulter/borsa-mcp-asistani",
        },
      ],
      othersTitle: "Diğer projeler",
      others: [
        {
          title: "Bankacılık Uygulaması — Full-Stack Web Uygulaması",
          description:
            "Node.js/Express ve TypeScript API, React yönetim paneli ve TypeORM/PostgreSQL veri katmanıyla bankacılık iş akışları. Refresh token saklama ve rate limiting için Redis, JWT ile güvenlik, Docker ile orkestrasyon.",
          tech: ["Node.js", "TypeScript", "React", "PostgreSQL", "Redis"],
          github: null,
        },
        {
          title: "Kütüphane Yönetim Sistemi — Öneri Sistemli Web Platformu",
          description:
            "React istemci, Node.js/Express API, MongoDB ve JWT kimlik doğrulamasıyla rol tabanlı bir kütüphane platformu. TF-IDF, kosinüs benzerliği ve hibrit öneri kullanan Python/scikit-learn tabanlı bir öneri servisi.",
          tech: ["React", "Node.js", "MongoDB", "Python", "scikit-learn"],
          github: "https://github.com/suleymanngulter/LMS",
        },
        {
          title: "Fitness Otomasyonu",
          description:
            ".NET Framework, MSSQL ve Entity Framework ile masaüstü fitness yönetim uygulaması.",
          tech: [".NET", "MSSQL", "Entity Framework"],
          github: "https://github.com/suleymanngulter/fitness-otomasyonu",
        },
        {
          title: "Kütüphane Otomasyonu",
          description: "Flutter ile geliştirilmiş kütüphane yönetim uygulaması.",
          tech: ["Flutter"],
          github: "https://github.com/suleymanngulter/kutuphane_otomasyonu",
        },
        {
          title: "Gelir/Gider Analiz Uygulaması",
          description:
            ".NET Core Web API, Entity Framework, MySQL, REST API ve Authentication ile masaüstü finansal yönetim uygulaması.",
          tech: [".NET Core", "Entity Framework", "MySQL", "REST API"],
          github: "https://github.com/suleymanngulter/GelirGiderAnalizi",
        },
        {
          title: "Asistan API",
          description:
            "Gelen kutunuzdaki okunmamış e-postaları ChatGPT API ile özetleyen yapay zeka asistanı. .NET Core Web API ile geliştirildi.",
          tech: [".NET Core", "ChatGPT API"],
          github: "https://github.com/suleymanngulter/AsistanAPI",
        },
        {
          title: "Emlak ve Araç Kiralama Sistemi Analiz ve Tasarımı",
          description:
            "Kiralama sistemi için gereksinim, senaryo, teknik ve hukuki fizibilite analizi ve tasarımı.",
          tech: ["Analysis", "Design"],
          github: "https://github.com/suleymanngulter/Emlak_ve_Arac_Kiralama_Sistemi_Analiz_Tasarimi",
        },
        {
          title: "Araç Satış ve Teknik Servis Takip Sistemi",
          description:
            "Araç satış ve teknik servis takibi için ekip projesi. .NET Framework masaüstü uygulaması, MSSQL ile veritabanı işlemleri (triggers, stored procedures).",
          tech: [".NET", "MSSQL"],
          github: "https://github.com/AracSatisveTeknikServisTakipSistemi/ProjeVtys",
        },
      ],
    },
    contact: {
      title: "Birlikte çalışalım",
      subtitle: "Projeleriniz veya işbirliği için benimle iletişime geçebilirsiniz.",
      location: "İstanbul, Kocaeli",
      eyebrow: "İletişim",
      formTitle: "E-posta ile ulaşın",
      formHint: "Dönüşler e-posta veya LinkedIn üzerinden.",
      send: "E-posta gönder",
      points: [
        "Node.js, TypeScript ve NestJS ile backend",
        "Mikroservis ve clean architecture",
        "Hızlı, net iletişim",
      ],
    },
    footer: {
      rights: "Tüm hakları saklıdır.",
    },
    a11y: {
      skipToContent: "İçeriğe atla",
      openMenu: "Menüyü aç",
      closeMenu: "Menüyü kapat",
      newTab: "(yeni sekmede açılır)",
    },
    meta: {
      title: "Süleyman Gülter | Software Engineer",
      description:
        "Süleyman Gülter - Software Engineer. Projelerim, deneyimlerim ve iletişim bilgilerim.",
    },
  },
  en: {
    nav: {
      about: "About",
      education: "Education",
      experience: "Experience",
      skills: "Skills",
      projects: "Projects",
      contact: "Contact",
    },
    hero: {
      hello: "Hi, I'm",
      tagline:
        "Software engineer: Node.js, TypeScript, NestJS, PostgreSQL and AI & Search",
      getInTouch: "Get in Touch",
    },
    journey: {
      scrollHint: "Scroll",
      searchMap: { query: "red", near: ["apple", "car", "strawberry"] },
      chapters: [
        {
          index: "01 — Backend",
          title: "APIs and services",
          text: "REST APIs with Node.js, TypeScript and NestJS; clean architecture and microservice design.",
        },
        {
          index: "02 — Data",
          title: "Data layers and queues",
          text: "Schema design with PostgreSQL and MySQL; queue-based asynchronous workflows.",
        },
        {
          index: "03 — AI & Search",
          title: "Search by meaning",
          text: "Search pipelines with embeddings, pgvector retrieval and cross-encoder reranking.",
        },
        {
          index: "04 — Quality",
          title: "Testing and delivery",
          text: "Unit and integration tests run on every push in GitHub Actions; code that fails them never ships.",
        },
        {
          index: "05 — Docker",
          title: "Containers",
          text: "We package and ship our services as Docker containers; the same image runs in development, testing and production.",
        },
        {
          index: "06 — Open source",
          title: "Reviewed code",
          text: "Contributions to open source projects; AI-generated code reviewed for design, tests and behavior before it ships.",
        },
      ],
    },
    about: {
      title: "About",
      text: "Software engineer working in backend development: APIs with Node.js, TypeScript and NestJS, data layers with PostgreSQL and MySQL, and queue-based asynchronous workflows. Search pipelines with embeddings, pgvector and reranking. Services verified with unit and integration tests and delivered with Docker. Development with AI coding tools, with generated code reviewed for design, tests and behavior before it ships.",
    },
    education: {
      title: "Education",
      gpa: "GPA",
      items: [
        {
          school: "Düzce University",
          dateRange: educationDates.duzce,
          program: "Computer Engineering",
          gpa: "3.23",
          extra: null as string | null,
        },
        {
          school: "Dumlupınar University",
          dateRange: educationDates.dumlupinar,
          program: "Computer Engineering English Preparatory School",
          gpa: "3.01",
          extra: "Pearson B1 English Certificate",
        },
        {
          school: "Karamürsel Anatolian High School",
          dateRange: educationDates.karamursel,
          program: "",
          gpa: "",
          extra: null as string | null,
        },
      ],
    },
    experience: {
      title: "Experience",
      projectLink: "Project link",
      items: [
        {
          title: "Software Engineer",
          dateRange: experienceDates.yukatech,
          org: "Yukatech Bilişim A.Ş.",
          highlights: [
            "Backend service and REST API development with Node.js, TypeScript and NestJS, structured around Clean Architecture.",
            "Asynchronous communication between services with RabbitMQ; Redis for caching and rate limiting.",
            "Data modeling with PostgreSQL and MySQL; authorization with JWT and role checks.",
            "Unit and integration tests in GitLab CI; services run with Docker Compose.",
          ],
          link: null as string | null,
        },
        {
          title: "Entrepreneur — SATaiLITE",
          dateRange: experienceDates.satailite,
          org: "Entrepreneurship Marathon, Düzce Teknopark",
          highlights: [
            "Co-developed an AI-assisted flood-risk detection concept combining satellite imagery, historical flood records and meteorological data; finalist team at Düzce Teknopark.",
            "Designed the technical approach around NDWI and SAR data for water/surface analysis, with CNN, LSTM and ResNet models planned for segmentation and change detection.",
          ],
          link: "https://github.com/suleymanngulter/SATaiLITE-StartUp" as string | null,
        },
        {
          title: "Hackathon Coordinator",
          dateRange: experienceDates.gdg,
          org: "GDG On Campus Düzce University",
          highlights: [
            "Built and coordinated the team; redesigned interviews to evaluate learning ability, collaboration and technical competence.",
            "Planned hackathon operations and distributed responsibilities; took part in event delivery and crisis management.",
          ],
          link: null as string | null,
        },
        {
          title: "Backend Developer Intern",
          dateRange: experienceDates.tersan,
          org: "Tersan Shipyard",
          highlights: [
            "Backend development with .NET Core on ERP services, working with REST APIs and SOAP integrations.",
            "Worked on data access with a layered architecture and Entity Framework, and on containerization with Docker.",
          ],
          link: null as string | null,
        },
        {
          title: "Mobile Developer Intern",
          dateRange: experienceDates.tba,
          org: "TBA Academy",
          highlights: [
            "Developed a cross-platform library automation application with Flutter and Dart.",
            "Built the book listing, search and administration screens with reusable widgets.",
          ],
          link: null as string | null,
        },
        {
          title: "Entrepreneur — TarlaBot",
          dateRange: experienceDates.tarlabot,
          org: "Entrepreneurship Marathon, Düzce Teknopark",
          highlights: [
            "Designed the system concept and mobile interface prototype for an unmanned agricultural vehicle startup selected as a finalist.",
            "Contributed to requirements analysis, product positioning, the business model and the jury presentation.",
          ],
          link: "https://github.com/suleymanngulter/TarlaBotStartUp" as string | null,
        },
      ],
    },
    skills: {
      title: "Skills",
      categories: [
        {
          name: "Backend",
          items: [
            "Node.js",
            "TypeScript",
            "NestJS",
            "Express.js",
            "Go",
            "C#",
            "ASP.NET Core",
            ".NET Core",
            "Python",
            "FastAPI",
            "Rust",
            "REST APIs",
            "Clean Architecture",
            "Multitier Architecture",
            "Microservices",
          ],
        },
        {
          name: "Data",
          items: [
            "PostgreSQL",
            "pgvector",
            "MySQL",
            "MSSQL",
            "MongoDB",
            "Redis",
            "TimescaleDB",
            "Prisma",
            "TypeORM",
            "Entity Framework Core",
            "Entity Framework",
            "SQLAlchemy",
            "S3",
            "Apache DataFusion",
            "Polars",
            "Parquet",
          ],
        },
        {
          name: "AI & Search",
          items: [
            "RAG",
            "LLM Fine-tuning",
            "Similarity Metrics",
            "Embeddings (BGE-M3)",
            "Cross-encoder Reranking",
            "Ollama",
            "Gemini",
            "ChromaDB",
            "Langfuse",
            "OpenTelemetry",
            "PyTorch",
            "Transformers",
          ],
        },
        {
          name: "Messaging & Delivery",
          items: [
            "RabbitMQ",
            "BullMQ",
            "pg-boss",
            "Docker",
            "Docker Compose",
            "GitLab CI",
            "Prometheus",
            "Grafana",
          ],
        },
        {
          name: "Mobile",
          items: [
            "Flutter",
            "React-Native",
          ],
        },
        {
          name: "Soft Skills",
          items: [
            "Management",
            "Organization",
            "Innovative Thinking",
            "Teamwork",
          ],
        },
      ],
    },
    openSource: {
      label: "Open Source",
      viewPr: "View PR",
      items: [
        {
          title: "JSONBench: Apache DataFusion",
          repo: "ClickHouse/ClickBench",
          number: 3573,
          date: { start: { month: 11, year: 2026 } },
          description:
            "Added Apache DataFusion to ClickHouse's JSON analytics benchmark, as a Rust binary that loads Bluesky NDJSON into Zstd-compressed Parquet shards.",
          tech: ["Rust", "Apache DataFusion", "Parquet"],
          url: "https://github.com/ClickHouse/ClickBench/pull/3573",
        },
        {
          title: "JSONBench: Polars",
          repo: "ClickHouse/ClickBench",
          number: 3572,
          date: { start: { month: 11, year: 2026 } },
          description:
            "Added Polars to the same benchmark, with a lightweight Python HTTP query server and streaming execution.",
          tech: ["Python", "Polars"],
          url: "https://github.com/ClickHouse/ClickBench/pull/3572",
        },
        {
          title: "pg_deltax update",
          repo: "ClickHouse/ClickBench",
          number: 3649,
          date: { start: { month: 12, year: 2026 } },
          description:
            "Updated the pg_deltax PostgreSQL extension to a pinned upstream commit, running it on x86_64 from a prebuilt AlmaLinux 9 RPM container.",
          tech: ["PostgreSQL", "Docker", "RPM"],
          url: "https://github.com/ClickHouse/ClickBench/pull/3649",
        },
        {
          title: "Apache Doris: loading 1 billion rows",
          repo: "ClickHouse/ClickBench",
          number: 4454,
          date: { start: { month: 12, year: 2026 } },
          description:
            "A fix for Doris hitting its memory limit when loading 1 billion rows in a single INSERT: the files are split into groups of at most 16 GiB, each loaded with its own INSERT.",
          tech: ["Apache Doris", "Bash", "SQL"],
          url: "https://github.com/ClickHouse/ClickBench/pull/4454",
        },
        {
          title: "VeloDB: loading a file over 100 GiB in pieces",
          repo: "ClickHouse/ClickBench",
          number: 4453,
          date: { start: { month: 12, year: 2026 } },
          description:
            "A fix for VeloDB silently refusing a file over its 100 GiB stream load limit: the file is cut at line ends into 25 GiB pieces, each loaded on its own, and every load's answer is checked.",
          tech: ["VeloDB", "Apache Doris", "Bash"],
          url: "https://github.com/ClickHouse/ClickBench/pull/4453",
        },
      ],
    },
    projects: {
      title: "Projects",
      viewOnGitHub: "View on GitHub",
      items: [
        {
          title: "Kumsal Restaurant — Microservice Web Application",
          description:
            "API gateway, auth, restaurant, order and kitchen services in Express.js and TypeScript; newsletter service in Go. RabbitMQ and a transactional outbox for events between services, a separate PostgreSQL database per service, CQRS for the catalog; monitoring with Prometheus and Grafana.",
          tech: ["TypeScript", "Go", "RabbitMQ", "PostgreSQL", "Redis", "Docker"],
          github: "https://github.com/suleymanngulter/Restoran-Uygulamasi",
        },
        {
          title: "NeuroPDF — AI-Powered PDF Workspace",
          description:
            "Graduation project. Autonomous tool routing, RAG, persistent conversation memory and browser-side PDF operations. PostgreSQL for chat history, Redis/Celery for background jobs, ChromaDB with Gemini/Ollama for retrieval and generation.",
          tech: ["Next.js", "FastAPI", "PostgreSQL", "Redis", "ChromaDB"],
          github: "https://github.com/BM-NeuroPDF/NeuroPDF",
        },
        {
          title: "AsistanBro — AI Coding Assistant for VS Code",
          description:
            "A privacy-first local coding assistant: a TypeScript VS Code extension backed by FastAPI. Semantic caching with ChromaDB, usage/cost tracking with SQLite; failover routing between Groq, Gemini and OpenRouter with a circuit breaker.",
          tech: ["TypeScript", "Python", "FastAPI", "ChromaDB", "Docker"],
          github: "https://github.com/suleymanngulter/asistanbro",
        },
        {
          title: "StudentMarket — Student Marketplace Mobile App",
          description:
            "A student marketplace built with React Native/Expo. Modular FastAPI backend, PostgreSQL/Supabase data layer; WebSockets and Redis Pub/Sub for real-time chat, Celery for asynchronous tasks.",
          tech: ["React Native", "FastAPI", "PostgreSQL", "Redis", "Celery"],
          github: null,
        },
        {
          title: "Borsa MCP Assistant — MCP Server for Portfolio Tracking",
          description:
            "A Python/FastMCP server exposing portfolio tools. yfinance and TEFAS for market data, SQLite for watchlists and history, Gemini for analysis; scheduled SMTP/Telegram alerts and a FastAPI REST interface.",
          tech: ["Python", "FastMCP", "FastAPI", "SQLite", "Gemini"],
          github: "https://github.com/suleymanngulter/borsa-mcp-asistani",
        },
      ],
      othersTitle: "Other projects",
      others: [
        {
          title: "Banking App — Full-Stack Web Application",
          description:
            "Banking workflows with a Node.js/Express and TypeScript API, a React dashboard and a TypeORM/PostgreSQL data layer. Redis for refresh-token storage and rate limiting, JWT security, Docker orchestration.",
          tech: ["Node.js", "TypeScript", "React", "PostgreSQL", "Redis"],
          github: null,
        },
        {
          title: "Library Management System — Web Platform with Recommendations",
          description:
            "A role-based library platform with a React client, Node.js/Express API, MongoDB and JWT authentication. A Python/scikit-learn recommendation service using TF-IDF, cosine similarity and hybrid recommendations.",
          tech: ["React", "Node.js", "MongoDB", "Python", "scikit-learn"],
          github: "https://github.com/suleymanngulter/LMS",
        },
        {
          title: "Fitness Automation",
          description:
            "A desktop fitness management application built with .NET Framework, MSSQL, and Entity Framework.",
          tech: [".NET", "MSSQL", "Entity Framework"],
          github: "https://github.com/suleymanngulter/fitness-otomasyonu",
        },
        {
          title: "Library Automation",
          description:
            "A library management application developed with Flutter.",
          tech: ["Flutter"],
          github: "https://github.com/suleymanngulter/kutuphane_otomasyonu",
        },
        {
          title: "Income/Expense Analysis App",
          description:
            "A desktop application for financial management using .NET Core Web API, Entity Framework, MySQL, REST API, and Authentication.",
          tech: [".NET Core", "Entity Framework", "MySQL", "REST API"],
          github: "https://github.com/suleymanngulter/GelirGiderAnalizi",
        },
        {
          title: "Assistant API",
          description:
            "An AI assistant that summarizes unread emails in your inbox using .NET Core Web API and the ChatGPT API.",
          tech: [".NET Core", "ChatGPT API"],
          github: "https://github.com/suleymanngulter/AsistanAPI",
        },
        {
          title: "Real Estate & Car Rental System Analysis & Design",
          description:
            "Requirements, scenario, technical, and legal feasibility analysis and design for a rental system.",
          tech: ["Analysis", "Design"],
          github: "https://github.com/suleymanngulter/Emlak_ve_Arac_Kiralama_Sistemi_Analiz_Tasarimi",
        },
        {
          title: "Vehicle Sales & Technical Service Tracking System",
          description:
            "A team project for tracking vehicle sales and services. Developed as a .NET Framework desktop application using MSSQL for all database operations (triggers, stored procedures, etc.).",
          tech: [".NET", "MSSQL"],
          github: "https://github.com/AracSatisveTeknikServisTakipSistemi/ProjeVtys",
        },
      ],
    },
    contact: {
      title: "Let's work together",
      subtitle:
        "Feel free to reach out for projects or collaboration opportunities.",
      location: "Istanbul, Kocaeli",
      eyebrow: "Contact",
      formTitle: "Reach out by email",
      formHint: "I reply via email or LinkedIn.",
      send: "Send email",
      points: [
        "Backend with Node.js, TypeScript and NestJS",
        "Microservices and clean architecture",
        "Clear, fast communication",
      ],
    },
    footer: {
      rights: "All rights reserved.",
    },
    a11y: {
      skipToContent: "Skip to content",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      newTab: "(opens in a new tab)",
    },
    meta: {
      title: "Süleyman Gülter | Software Engineer",
      description:
        "Süleyman Gülter - Software Engineer. My projects, experience, and contact information.",
    },
  },
} as const;
