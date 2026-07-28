// ==========================================
// KONFIGURASI WEBSITE UCAPAN ULANG TAHUN
// ==========================================
// Kamu bisa mengubah data di bawah ini sesuai keinginan!

const CONFIG = {
    // Nama penerima ucapan ulang tahun
    recipientName: "Rea",

    // Usia yang dirayakan (opsional, set ke null atau "" jika tidak ingin ditampilkan)
    age: "19",

    // Judul Utama Halaman
    greetingTitle: "Happy Birthday, Rea! 🎉",

    // Pesan Ucapan Singkat
    subTitle: "Gadis manis Kalimantan, semoga harimu penuh kebahagiaan!",

    // Pesan Surat Lengkap (Tampil di dalam Amplop / Kartu Ucapan)
    letterMessage: `Selamat ulang tahun, Rea! 🎉

Semoga di usia yang baru ini, setiap langkahmu selalu dipenuhi kebahagiaan, kesehatan, dan keberkahan. Semoga semua impian yang sedang kamu perjuangkan dimudahkan jalannya, setiap usahamu membuahkan hasil terbaik, dan setiap kesulitan yang datang selalu digantikan dengan kemudahan.

Terima kasih sudah menjadi pribadi yang baik dan membawa warna bagi orang-orang di sekitarmu. Tetaplah menjadi dirimu sendiri, teruslah tersenyum, dan jangan pernah berhenti percaya bahwa hari-hari terbaikmu masih menunggu di depan.

Semoga Tuhan selalu menjaga, melindungi, dan memberimu kekuatan, kebijaksanaan, serta hati yang penuh damai dalam setiap perjalanan hidupmu.

Selamat ulang tahun sekali lagi, Rea. Semoga tahun ini menjadi babak baru yang penuh cerita indah, tawa, dan pencapaian yang membanggakan. Happy Birthday! 🎂🎈✨`,

    // Galeri Foto Kenangan (Bisa ganti dengan URL foto kamu atau file lokal)
    gallery: [
        {
            image: "8910804691_17577256698_1784649921113.png",
            caption: "Momen Spesial ✨"
        },
        {
            image: "8910804691_17577256698_1785084163466.png",
            caption: "Kue Ulang Tahun 🎂"
        }
    ],

    // Musik Latar (Pilih 'synthesizer' untuk musik synthesizer bawaan, atau masukkan URL file audio MP3)
    musicType: "synthesizer", // 'synthesizer' atau 'custom'
    audioUrl: "", // Isi jika musicType adalah 'custom' (contoh: 'assets/music.mp3')

    // Pengaturan Efek
    enableConfetti: true,
    enableBalloons: true,
    enableMicrophoneBlow: false // Jika true, bisa tiup lilin via mik (opsional)
};

// Jangan ubah ini
if (typeof module !== 'undefined') {
    module.exports = CONFIG;
}
