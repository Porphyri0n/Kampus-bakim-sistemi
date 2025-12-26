Kampüs Bakım ve Arıza Takip Sistemi

Kampüs Bakım Sistemi, üniversite yerleşkesi içerisindeki teknik arızaların, bakım taleplerinin ve onarım süreçlerinin dijital ortamda yönetilmesini sağlayan kapsamlı bir web uygulamasıdır. Öğrenciler, personel ve teknisyenler arasındaki iletişimi hızlandırarak arızaların en kısa sürede çözülmesini hedefler.
🚀 Proje Hakkında

Bu proje, kampüs içerisindeki (fakülteler, yemekhane, kütüphane vb.) donanım, elektrik, tesisat gibi kategorilerdeki sorunların raporlanması ve bu raporların ilgili teknik personele atanarak takibinin yapılması amacıyla geliştirilmiştir. Modern web teknolojileri kullanılarak, kullanıcı dostu ve mobil uyumlu bir arayüz sunar.
Öne Çıkan Özellikler

    Rol Bazlı Yetkilendirme: Yönetici (Admin), Teknisyen, Personel ve Öğrenci olmak üzere 4 farklı kullanıcı rolü.

    Anlık Arıza Bildirimi: Öğrenciler ve personeller, konum ve fotoğraf ekleyerek hızlıca arıza kaydı oluşturabilir.

    Yönetici Paneli:

        Detaylı istatistikler ve grafiksel raporlar (Recharts ile).

        Personel, kullanıcı, lokasyon ve kategori yönetimi.

        Şirket/Kurum ayarları ve bakım modu kontrolü.

    Teknisyen Portalı: Kendisine atanan görevleri görüntüleme, durum güncelleme (İşlemde, Tamamlandı vb.) ve iş geçmişi takibi.

    Duyarlı Tasarım (Responsive): Tailwind CSS ile geliştirilmiş, hem masaüstü hem de mobil cihazlarda kusursuz çalışan arayüz.

    Bulut Tabanlı Altyapı: Firebase Authentication ve Firestore Database ile güvenli ve gerçek zamanlı veri yönetimi.

🛠️ Kullanılan Teknolojiler

Proje geliştirilirken aşağıdaki teknolojiler ve kütüphaneler kullanılmıştır:

    Frontend: React (v19), TypeScript

    Build Tool: Vite

    Backend & Veritabanı: Firebase (Firestore, Auth, Hosting)

    Stil & UI: Tailwind CSS, Lucide React (İkonlar)

    Veri Görselleştirme: Recharts

⚙️ Kurulum ve Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyin:

Ön Hazırlık: Bilgisayarınızda Node.js yüklü olmalıdır.

    Projeyi Klonlayın:
    Bash

git clone https://github.com/Porphyri0n/Kampus-bakim-sistemi
cd kampus-bakim-sistemi

Bağımlılıkları Yükleyin:
Bash

npm install

Firebase Yapılandırması: Projenin çalışabilmesi için Firebase yapılandırmasına ihtiyacı vardır. src/firebase.ts (veya firebase.js) dosyasındaki yapılandırma ayarlarının kendi Firebase projenize bağlı olduğundan emin olun veya .env dosyanızı oluşturun.

Uygulamayı Başlatın:
Bash

    npm run dev

    Uygulama genellikle http://localhost:3000 adresinde çalışacaktır.

📱 Kullanım Senaryoları

    Yönetici Girişi: Sisteme tam erişim sağlar. Arıza havuzunu yönetir, teknisyen ataması yapar ve sistemin genel ayarlarını değiştirir.

    Teknisyen Girişi: "Yapılacaklar" listesindeki görevleri üstlenir, arıza ile ilgili notlar ekler ve görevi tamamlar.

    Öğrenci/Personel Girişi: Yeni bir arıza kaydı oluşturur, geçmiş bildirimlerinin durumunu (Sırada, Tamir Ediliyor, Tamamlandı) takip eder.

    Not: Geliştirme aşamasında hızlı test için giriş ekranındaki hazır kullanıcı butonları kullanılabilir (Şifre: ankara.06).

👥 Geliştirici Ekibi

Bu proje aşağıda isimleri belirtilen ekip tarafından geliştirilmiştir:

    Erdoğan Başer

    Talha Yiğit

    Emir Koray Çoban

    Kemal Metehan Özpeker
