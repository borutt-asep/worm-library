// Start aplikasi. Dimuat paling akhir: semua data & modul sudah tersedia.

// Atlas untuk CSS (.seg dan .himg) lewat CSS variable
R.setProperty('--a',cssUrl(ATLAS));
R.setProperty('--b',cssUrl(ATLAS2));

$('cCrop').value=CROP_DEFAULT;$('vCrop').textContent=CROP_DEFAULT+'px';   // nilai awal slider "Potong tile" dari config.js
$('sub').textContent=modeText('skin').sub;
pills();
render();
