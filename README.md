# Kişisel Bütçe Takip Web Uygulaması

Bu proje, üniversite final projesi standartlarına uygun olarak tasarlanmış, tam kapsamlı, güvenli ve responsive (mobil ve masaüstü uyumlu) bir **Kişisel Bütçe Takip Web Uygulaması**dır.

Projenin temel odak noktası, kullanıcıların gelir ve giderlerini kategori bazlı kaydetmesi, aylık harcama limitleri ve tasarruf hedefleri belirlemesi, sistemin otomatik finansal durum analizi yaparak kullanıcıyı uyarması ve verilerin güvenli bir şekilde PostgreSQL veritabanında saklanmasıdır.

---

## 🚀 Öne Çıkan Özellikler

1. **Güvenli Kimlik Doğrulama & Yetkilendirme (JWT & bcrypt)**:
   - Kayıt olma, giriş yapma ve çıkış yapma özellikleri.
   - Şifreler veritabanında `bcryptjs` ile hashlenerek saklanır.
   - **Kullanıcı Veri İzolasyonu**: Her kullanıcı yalnızca kendi gelir, gider, bütçe ve tasarruf verilerini görebilir ve yönetebilir (SQL enjeksiyonuna karşı parametrik sorgularla korumalı).

2. **Dashboard (Özet Ekranı)**:
   - Toplam Gelir, Toplam Gider ve Güncel Bakiye kartları.
   - Aylık bütçe kullanımını gösteren ilerleme çubuğu.
   - Gerçek zamanlı harcama uyarıları.
   - Son 5 işlemin listesi.

3. **Gelir ve Gider Yönetimi (CRUD)**:
   - Tutar, İşlem Türü (Gelir/Gider), Kategori, Açıklama ve Tarih alanlarını içeren işlemler.
   - Ekleme, düzenleme, silme ve listeleme özellikleri.
   - Tarih Filtreleme (Bu Hafta, Bu Ay, Son 3 Ay, Tüm Zamanlar).

4. **Kategoriler**:
   - **Gelir**: Maaş, Burs, Serbest Çalışma, Diğer.
   - **Gider**: Yemek, Ulaşım, Eğitim, Alışveriş, Fatura, Eğlence, Diğer.

5. **Görsel Grafikler ve Analizler (Recharts)**:
   - Gider dağılımını gösteren pasta grafik (Pie Chart).
   - Aylık gelir ve giderleri karşılaştıran sütun grafik (Bar Chart).
   - Net tasarruf ve harcama oranlarını gösteren finansal özet raporu.

6. **Aylık Bütçe Limiti**:
   - Kullanıcı aylık harcama limiti (bütçe) belirleyebilir.
   - Harcanan, kalan tutarlar ve limit doluluk oranı ilerleme çubuğu ile gösterilir.

7. **Tasarruf Hedefleri**:
   - Hedef Adı, Hedef Tutar, Biriken Tutar bilgileriyle tasarruf hedefleri oluşturma.
   - İlerleme çubuğu ve tamamlanma yüzdesi.

8. **Akıllı Harcama Uyarıları (Otomatik Analizler)**:
   - Giderlerin gelirleri aşması durumunda uyarı.
   - Aylık bütçenin %80'inden fazlası harcandığında sarı renkli limit uyarısı.
   - Son 30 günde en çok harcama yapılan kategorinin otomatik tespiti ve gösterilmesi.

9. **Profil Yönetimi**:
   - Kullanıcı bilgileri ve üyelik tarihi gösterimi.
   - Mevcut şifreyi doğrulayarak yeni şifre belirleme özelliği.

---

## 🛠 Kullanılan Teknolojiler

### Backend
- **Node.js** & **Express.js**: REST API sunucusu.
- **PostgreSQL**: İlişkisel veritabanı.
- **pg (node-postgres)**: Güvenli ve parametrik SQL sorguları için.
- **jsonwebtoken (JWT)**: Oturum doğrulama.
- **bcryptjs**: Şifre şifreleme.
- **dotenv**: Çevre değişkenleri yönetimi.

### Frontend
- **React**: Bileşen tabanlı kullanıcı arayüzü kütüphanesi.
- **Vite**: Hızlı frontend derleyici.
- **Tailwind CSS**: Modern ve responsive arayüz tasarımı.
- **React Router DOM**: Sayfalar arası yönlendirme ve korumalı rotalar.
- **Recharts**: Grafikler ve veri görselleştirme.
- **Lucide React**: Modern arayüz ikonları.

---

## 📂 Proje Klasör Yapısı

```
workspace/
├── backend/                  # Node.js API Projesi
│   ├── config/               # DB Bağlantı ve Başlatma Konfigürasyonları
│   ├── controllers/          # İstek Mantığı ve SQL Sorguları
│   ├── database/             # PostgreSQL Tablo Oluşturma Şeması (schema.sql)
│   ├── middleware/           # JWT Yetkilendirme Kontrolleri
│   ├── routes/               # API Uç Noktalarının Tanımları
│   ├── .env.example          # Çevre Değişkenleri Şablonu
│   ├── .env                  # Yerel Değişkenler
│   ├── package.json          # Backend Bağımlılıkları ve Scriptleri
│   └── server.js             # Sunucu Giriş Noktası
│
├── frontend/                 # Vite React Arayüz Projesi
│   ├── src/
│   │   ├── components/       # Ortak Bileşenler (Sidebar, Header, StatCard vb.)
│   │   ├── context/          # Global Oturum Yönetimi (AuthContext.jsx)
│   │   ├── pages/            # Sayfalar (Dashboard, Transactions, Analytics, vb.)
│   │   ├── utils/            # API Servis Yardımcısı (api.js)
│   │   ├── App.jsx           # Rota ve Layout Yapılandırması
│   │   ├── index.css         # Tailwind Girişleri ve Özel CSS'ler
│   │   └── main.jsx          # React DOM Başlatıcı
│   ├── index.html            # Ana HTML Şablonu (Inter Fontu Dahil)
│   ├── tailwind.config.js    # Tailwind Ayarları ve Mavi Temalı Renk Paleti
│   ├── postcss.config.js     # PostCSS Ayarları
│   ├── vite.config.js        # Vite Ayarları ve Geliştirme Proxy'si
│   └── package.json          # Frontend Bağımlılıkları ve Scriptleri
│
└── KURULUM.md                # Adım Adım Kurulum ve Veritabanı Yapılandırma Kılavuzu
```

---

## 🔧 Hızlı Başlangıç

Detaylı kurulum adımları, PostgreSQL veritabanı oluşturma adımları ve çalıştırma komutları için lütfen kök dizinde bulunan **[KURULUM.md](file:///c:/Users/ayseg/OneDrive/Masaüstü/bilgisayar ödev2/KURULUM.md)** kılavuzunu inceleyin.
