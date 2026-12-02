/**
 * Sumber data profil kedai Blue'sukan Kopi (#tentang)
 * Data alamat, jam buka, link Google Maps, dan program guru diambil dari HomePage.jsx & Footer.jsx.
 * Field yang belum tersedia di kode diberi komentar TODO agar mudah diisi.
 */

export const CAFE_PROFILE = {
  brandName: "Blue'sukan Kopi",
  shortName: 'Bluesukan',
  tagline: 'Warung kayu di sisi Bendung Gerak Serayu, Rawalo, Banyumas.',
  heroTitle: 'Kedai di tepi Serayu.',
  story:
    'Berawal dari warung kayu sederhana di pinggir Bendung Gerak Serayu, Rawalo, Banyumas, kami ingin jadi tempat singgah yang hangat buat siapa saja. Datang sendiri buat bengong sore, atau ramai-ramai ngobrol sampai malam tanpa perlu terburu-buru.',
  ribbonHighlight: {
    title: 'Guru honorer makan siang gratis.',
    subtitle: 'Tunjukkan kartu identitas guru aktif ke kasir.',
  },
  values: [
    {
      num: '01',
      title: 'Santai tanpa buru-buru',
      desc: 'Duduk menghadap aliran Serayu, pesan santai dari meja, dan nikmati waktu tanpa suara bising kota.',
    },
    {
      num: '02',
      title: 'Menu rumahan & jujur',
      desc: 'Kopi, susu coklat, mendoan hangat, nasi bakar, hingga gabin eskrim dengan harga warung yang jelas.',
    },
    {
      num: '03',
      title: 'Ramah warga & komunitas',
      desc: 'Terbuka untuk diskusi komunitas, kumpul teman, serta program apresiasi guru honorer makan siang gratis.',
    },
  ],
  seatingAreas: [
    {
      code: 'IN',
      sampleCode: 'IN-01',
      label: 'Indoor',
      areaName: 'Teras Beratap',
      desc: 'Teduh di bawah atap kayu, dekat bar seduh dan colokan. Nyaman buat kerja santai atau hujan sore.',
    },
    {
      code: 'OUT',
      sampleCode: 'OUT-01',
      label: 'Outdoor',
      areaName: 'Area Terbuka',
      desc: 'Angin sepoi langsung dari tepi Bendung Gerak Serayu. Favorit buat nongkrong sore dan malam.',
    },
    {
      code: 'LT2',
      sampleCode: 'LT2-01',
      label: 'Lt 2',
      areaName: 'Lantai Atas',
      desc: 'Sudut lebih tinggi dengan pandangan luas ke arah sungai. Pas buat rombongan atau ngobrol lebih tenang.',
    },
  ],
  schedule: [
    { id: 'mon', label: 'Senin', hours: 'Libur', isHoliday: true },
    { id: 'tue-thu', label: 'Selasa – Kamis', hours: '11.00 – 00.00 WIB', isHoliday: false },
    { id: 'fri', label: 'Jumat', hours: '15.00 – 00.00 WIB', isHoliday: false },
    { id: 'sat', label: 'Sabtu', hours: '10.00 – 00.00 WIB', isHoliday: false },
    { id: 'sun', label: 'Minggu', hours: '10.00 – 22.00 WIB', isHoliday: false },
  ],
  practicalInfo: {
    address: 'Kawasan Tepi Bendung Gerak Serayu, Rawalo, Banyumas, Jawa Tengah',
    landmark: 'Sisi Bendung Gerak Serayu, Rawalo',
    // TODO: lengkapi detail fasilitas aktual kedai (mis. Wi-Fi, stopkontak, mushola, area parkir)
    facilities: 'Indoor, outdoor & lantai 2; pesan mandiri QR meja',
    paymentMethods: 'QRIS & Tunai di kasir',
    mapsUrl: 'https://maps.google.com/?q=Bendung+Gerak+Serayu+Rawalo+Banyumas',
  },
  reservation: {
    title: 'Reservasi & Komunitas',
    // TODO: sesuaikan syarat minimal orang / jam reservasi atau ketentuan acara komunitas bila ada
    note: 'Mau adakan kumpul komunitas, rapat santai, atau pesan tempat rombongan? Hubungi kami lebih dulu agar meja bisa disiapkan.',
    contacts: {
      whatsapp: {
        label: 'WhatsApp Reservasi',
        // TODO: isi link WhatsApp resmi kedai, mis. 'https://wa.me/6281234567890?text=Halo%20Bluesukan'
        url: '',
      },
      instagram: {
        label: 'Instagram',
        handle: '@bluesukankopi',
        // TODO: isi URL & handle Instagram resmi kedai, mis. 'https://instagram.com/bluesukankopi'
        url: '',
      },
    },
  },
};
