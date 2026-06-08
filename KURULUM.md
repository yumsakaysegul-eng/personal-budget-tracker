# Adım Adım Kurulum Kılavuzu

Bu kılavuz, **Kişisel Bütçe Takip Uygulaması**'nı yerel bilgisayarınızda (Windows) sıfırdan kurup çalıştırmanız için gerekli adımları içermektedir.

---

## 1. Adım: Ön Gereksinimlerin Yüklenmesi

Uygulamayı çalıştırabilmek için bilgisayarınızda **Node.js** ve **PostgreSQL** kurulu olmalıdır.

### A. Node.js Kurulumu
1. [Node.js Resmi Web Sitesi](https://nodejs.org/tr/) adresine gidin.
2. **LTS (Önerilen)** sürümünü indirip kurun.
3. Kurulum bittikten sonra komut satırını açıp aşağıdaki komutla doğruluğunu kontrol edin:
   ```bash
   node -v
   npm -v
   ```

### B. PostgreSQL Kurulumu
1. [PostgreSQL İndirme Sayfası](https://www.postgresql.org/download/windows/) adresine gidin ve Windows yükleyicisini indirin.
2. Kurulum adımlarında varsayılan ayarları takip edin. Kurulum sırasında belirleyeceğiniz **postgres kullanıcısı şifresini (password)** bir yere not edin (varsayılan genelde `postgres` veya kendi belirleyeceğiniz bir şifredir).
3. pgAdmin 4 uygulamasını açarak veya komut satırından PostgreSQL'e bağlanın.

---

## 2. Adım: Veritabanının Oluşturulması

PostgreSQL üzerinde projenin kullanacağı veritabanını oluşturmanız gerekmektedir:

1. **pgAdmin 4** uygulamasını açın.
2. Sol menüden **Servers > PostgreSQL > Databases** yolunu izleyin.
3. **Databases** üzerine sağ tıklayıp **Create > Database...** seçeneğini seçin.
4. Database adına **`butce_takip`** yazın ve **Save** butonuna tıklayarak oluşturun.

*(Not: Tabloları elle oluşturmanıza gerek yoktur. Sunucuyu ilk kez başlattığınızda, backend yazılımı `backend/database/schema.sql` dosyasındaki tabloları ve indeksleri otomatik olarak oluşturacaktır.)*

---

## 3. Adım: Çevre Değişkenlerinin Yapılandırılması

### Backend Yapılandırması
`backend` klasöründe yer alan **`.env`** dosyasını açarak veritabanı şifrenizi ve bilgilerinizi kontrol edin:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:SENIN_POSTGRES_SIFREN@localhost:5432/butce_takip
JWT_SECRET=supersecretjwtkeyforbutcetakipapp
NODE_ENV=development
```

- **`postgres`** (ilk kısım): PostgreSQL kullanıcı adınız.
- **`SENIN_POSTGRES_SIFREN`**: 1. Adımda belirlediğiniz PostgreSQL şifreniz.
- **`butce_takip`**: Oluşturduğunuz veritabanı adı.

---

## 4. Adım: Backend (Sunucu) Çalıştırılması

1. Yeni bir terminal (komut satırı) açın ve `backend` dizinine geçiş yapın:
   ```bash
   cd backend
   ```
2. Gerekli kütüphaneleri (bağımlılıkları) yükleyin:
   ```bash
   npm install
   ```
3. Sunucuyu başlatın:
   ```bash
   npm start
   ```
   *Eğer kodlarda değişiklik yaptıkça otomatik yeniden başlamasını isterseniz:*
   ```bash
   npm run dev
   ```
4. Konsolda **"Sunucu 5000 portunda çalışmaya başladı"** ve **"Database tables verified/created successfully."** mesajlarını gördüğünüzde backend sorunsuz çalışıyor demektir.

---

## 5. Adım: Frontend (Arayüz) Çalıştırılması

1. Ayrı bir terminal (komut satırı) daha açın ve `frontend` dizinine geçiş yapın:
   ```bash
   cd frontend
   ```
2. Arayüz kütüphanelerini yükleyin:
   ```bash
   npm install
   ```
3. React geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```
4. Terminalde yer alan adresi (genellikle **`http://localhost:3000`** veya `http://localhost:5173`) tarayıcınızda açın.

---

## 6. Adım: Uygulamanın Doğrulanması ve Kullanımı

Tarayıcınızda uygulama açıldıktan sonra:
1. **Kayıt Ol** sayfasına giderek yeni bir test kullanıcısı oluşturun.
2. Giriş yaptıktan sonra **Dashboard** ekranına yönlendirileceksiniz.
3. Dashboard sayfasından bütçe limitinizi (örn: `10000`) güncelleyin.
4. **İşlemler** sayfasına giderek bir Gelir (örn: Maaş, 15000 TL) ve birkaç Gider (örn: Yemek 1200 TL, Fatura 2000 TL) ekleyin.
5. Eklediğiniz işlemlerin **Dashboard** ve **Analizler** sayfalarındaki grafiklere anlık yansıdığını gözlemleyin.
6. Giderleriniz bütçe limitini veya gelirinizi aştığında oluşan otomatik uyarı mesajlarını kontrol edin.
7. **Tasarruf Hedefleri** sayfasından yeni hedefler belirleyip biriken tutarı güncelleyerek ilerleme çubuklarını test edin.
8. **Profil** sayfasından şifrenizi güncelleyerek yeni şifreyle çıkış/giriş yapmayı test edin.
