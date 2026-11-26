"""End-to-end checks for the six school scenarios plus a smoke test of every screen."""
import re

import pytest

from conftest import pdf_text

NO_PHOTO = "Dokumentasi visual tidak ditampilkan sesuai dengan preferensi privasi orang tua."


@pytest.mark.parametrize("route", ["masuk", "orang-tua", "guru", "kepala-sekolah", "admin", "manajemen", "privasi", "open-house"])
def test_every_screen_loads(app, route):
    a = app(route)
    assert len(a.page.inner_text("body")) > 300


def test_1_parent_downloads_weekly_report_and_archive(app):
    a = app("orang-tua", phone=True)
    p = a.page
    p.get_by_role("button", name="Laporan", exact=True).click()
    with p.expect_download() as d:
        p.get_by_role("button", name="Unduh PDF laporan Kirana").first.click()
    assert d.value.suggested_filename.startswith("Laporan-Mingguan-Kirana-")
    text = pdf_text(d.value.path()).upper()
    for part in ["KIRANA PARAMITHA", "KELAS KANCIL", "KEHADIRAN MINGGU INI", "KEGIATAN YANG DILAKUKAN", "CATATAN GURU", "PERSETUJUAN DAN PENERBITAN", "NOMOR DOKUMEN"]:
        assert part in text, part

    p.get_by_role("tab", name="Arsip").click()
    months = p.locator("details.month summary").all_inner_texts()
    assert len(months) >= 3
    with p.expect_download() as d:
        p.get_by_role("button", name="Unduh semester").first.click()
    archive = pdf_text(d.value.path()).upper()
    assert "DAFTAR ISI" in archive and "HAL." in archive
    assert "diunduh" in a.main_text()


def test_2_twins_parent_onboarding_and_switching(app):
    a = app("orang-tua", phone=True)
    p = a.page
    a.switch("Ayah Reza")
    assert "Langkah 1 dari 5" in a.main_text()
    p.get_by_role("button", name="Lanjut").click()
    p.get_by_role("button", name="Lanjut").click()
    # Arka: internal yes, publication no
    p.get_by_role("radio", name="Saya setuju").first.click()
    p.get_by_role("radio", name="Tidak setuju").nth(1).click()
    p.get_by_role("button", name="Simpan pilihan untuk Arka").click()
    # The form moves on to Alya automatically: decline internal documentation
    assert "Pilihan untuk Alya" in a.main_text()
    p.get_by_role("radio", name="Tidak setuju").first.click()
    p.get_by_role("button", name="Simpan pilihan untuk Alya").click()
    p.get_by_role("button", name="Lanjut").click()
    p.get_by_role("button", name="Lanjut").click()
    p.get_by_role("button", name="Mulai pakai Kelinciku").click()

    kids = p.locator(".kid-switch button").all_inner_texts()
    assert any("Arka" in k for k in kids) and any("Alya" in k for k in kids)
    p.get_by_role("button", name="Alya").first.click()
    p.get_by_role("button", name="Laporan", exact=True).click()
    p.get_by_role("tab", name="Catatan guru").click()
    alya_notes = a.main_text()
    assert "Alya" in alya_notes and "Arka mencocokkan" not in alya_notes
    p.get_by_role("button", name="Arka").first.click()
    assert "Arka" in a.main_text()


def test_3_declined_consent_gives_complete_text_report(app):
    a = app("orang-tua")
    p = a.page
    p.get_by_role("button", name="Bagas").first.click()
    p.get_by_role("button", name="Laporan", exact=True).click()
    p.get_by_role("button", name="Baca di aplikasi").click()
    body = a.main_text()
    assert NO_PHOTO in body
    assert "\nFoto\n" not in body
    with p.expect_download() as d:
        p.get_by_role("button", name="Unduh PDF laporan Bagas").click()
    text = pdf_text(d.value.path())
    assert "Dokumentasi visual tidak ditampilkan" in text
    assert "Foto contoh" not in text
    for part in ["RINGKASAN", "KEGIATAN YANG DILAKUKAN", "CATATAN GURU", "KETERAMPILAN DAN CAPAIAN"]:
        assert part in text.upper()


def test_4_teacher_attendance_activity_photo_rules_and_observation(app, tmp_path):
    from PIL import Image
    photo = tmp_path / "photo.jpg"
    Image.new("RGB", (400, 300), (180, 140, 100)).save(photo)

    a = app("guru")
    p = a.page
    p.get_by_role("button", name="Kehadiran").first.click()
    assert p.locator(".att-row").count() == 7
    p.get_by_role("button", name=re.compile("Tandai semua hadir")).click()
    p.get_by_role("group", name="Kehadiran Gilang").get_by_role("button", name="Terlambat").click()
    p.get_by_role("button", name="Simpan kehadiran").click()
    assert "Kehadiran tersimpan" in a.main_text()

    p.get_by_role("button", name="Kegiatan").first.click()
    p.get_by_role("button", name="Lagu daerah").click()
    p.set_input_files("#act-photo", str(photo))
    p.wait_for_timeout(300)
    p.get_by_role("button", name="Terbitkan ke orang tua Kelas Kancil").click()
    assert "wajah anak" in p.locator("[role=alert]").inner_text()
    p.get_by_role("radio", name="Ada anak yang tampak").click()
    people = p.get_by_role("group", name="Anak di foto")
    people.get_by_role("button", name="Kirana").click()
    people.get_by_role("button", name=re.compile("Nadhira")).click()
    assert "Foto ditahan" in p.locator(".tag-box .callout.bad").inner_text()
    people.get_by_role("button", name=re.compile("Nadhira")).click()
    assert "Boleh dibagikan" in p.locator(".tag-box .callout.ok").inner_text()
    p.get_by_label("Simpan sebagai templat saya").check()
    p.get_by_role("button", name="Terbitkan ke orang tua Kelas Kancil").click()
    assert p.locator(".tpl-own").count() == 1

    p.get_by_role("button", name="Observasi").first.click()
    p.locator(".tpl-opt").first.click()
    p.get_by_role("button", name=re.compile("Simpan, lanjut ke")).click()

    p.get_by_role("button", name="Beranda").first.click()
    p.locator("details.workload > summary").click()
    assert "bukan hasil pengukuran" in a.main_text()


def test_5_principal_review_return_approve_publish(app):
    a = app("guru")
    p = a.page
    p.get_by_role("button", name="Laporan").first.click()
    p.fill("#rep-theme", "Lagu dan Permainan Daerah")
    p.fill("#rep-high", "Anak bernyanyi lagu daerah dan bermain bersama.")
    p.fill("#rep-obs", "Anak-anak makin berani bernyanyi bersama.")
    p.get_by_role("button", name="Kirim ke Kepala Sekolah").click()

    report = re.compile("Kelas Kancil: Lagu dan Permainan")
    a.switch("Ibu Hartini")
    p.get_by_role("button", name="Periksa laporan").first.click()
    p.get_by_role("button", name=report).click()
    p.get_by_role("button", name="Minta revisi").click()
    p.fill("#rv-note", "Tolong tambahkan catatan untuk Rafa.")
    p.get_by_role("button", name="Kembalikan ke guru").click()

    a.switch("Ibu Ratna")
    assert "perlu diperbaiki" in a.main_text()
    p.get_by_role("button", name="Perbaiki").first.click()
    p.fill("#rn-s15", "Rafa ikut bernyanyi dan menirukan gerakan teman.")
    p.get_by_role("button", name="Kirim ulang").click()

    a.switch("Ibu Hartini")
    p.get_by_role("button", name="Periksa laporan").first.click()
    p.get_by_role("button", name=report).click()
    p.get_by_role("button", name="Setujui, terbitkan nanti").click()
    assert "Disetujui, belum terbit" in a.main_text()

    a.switch("Bunda Anindya")
    p.get_by_role("button", name="Kirana").first.click()
    p.get_by_role("button", name="Laporan", exact=True).click()
    assert p.locator(".report-hero h2").inner_text() != "Lagu dan Permainan Daerah"

    a.switch("Ibu Hartini")
    p.get_by_role("button", name="Periksa laporan").first.click()
    p.get_by_role("button", name=re.compile("Siap diterbitkan")).click()
    p.get_by_role("button", name=report).click()
    p.get_by_role("button", name="Terbitkan ke orang tua").click()
    p.locator(".back-line button").click()
    p.get_by_role("button", name=re.compile("Sudah terbit")).click()
    p.get_by_role("button", name=report).click()
    log = p.locator("ol.log").inner_text()
    for step in ["Dikirim untuk diperiksa", "Dikembalikan untuk revisi", "Revisi diajukan ulang", "Disetujui Kepala Sekolah", "Diterbitkan ke orang tua"]:
        assert step in log

    a.switch("Bunda Anindya")
    p.get_by_role("button", name="Kirana").first.click()
    p.get_by_role("button", name="Laporan", exact=True).click()
    assert p.locator(".report-hero h2").inner_text() == "Lagu dan Permainan Daerah"


def test_6_admin_corrects_parent_child_mapping(app):
    a = app("admin")
    p = a.page
    p.get_by_role("button", name="Siswa & Kelas").first.click()
    p.get_by_role("button", name="Koreksi data Rafa Pratama").click()
    p.select_option("#re-par", "p2")
    p.get_by_role("button", name="Simpan koreksi").click()
    assert "alasan" in p.locator("[role=alert]").inner_text().lower()
    p.fill("#re-why", "Sesuai formulir pendaftaran yang ditandatangani.")
    p.get_by_role("button", name="Simpan koreksi").click()

    a.switch("Ayah Reza")
    if "Langkah" in a.main_text():
        p.get_by_role("button", name="Lewati panduan").click()
    assert any("Rafa" in k for k in p.locator(".kid-switch button").all_inner_texts())

    a.switch("Ibu Dewi")
    p.get_by_role("button", name="Siswa & Kelas").first.click()
    p.get_by_role("button", name="Koreksi data Rafa Pratama").click()
    p.select_option("#re-par", "")
    p.fill("#re-why", "Salah hubung, Rafa bukan anak Ayah Reza.")
    p.get_by_role("button", name="Simpan koreksi").click()
    p.get_by_role("button", name="Privasi & data").first.click()
    p.get_by_role("tab", name="Riwayat").click()
    assert "Mengoreksi data Rafa Pratama" in p.locator(".list li").first.inner_text()


def test_consent_withdrawal_reaches_teacher_and_report(app):
    a = app("orang-tua")
    p = a.page
    p.get_by_role("button", name="Akun").first.click()
    p.get_by_role("button", name=re.compile("^Persetujuan dokumentasi")).click()
    p.get_by_role("radio", name="Tidak setuju").first.click()
    p.get_by_role("button", name="Simpan pilihan untuk Kirana").click()

    a.switch("Ibu Ratna")
    p.get_by_role("button", name=re.compile("^Notifikasi")).first.click()
    assert "Izin dokumentasi internal ditarik" in p.locator(".notif").first.inner_text()
    p.keyboard.press("Escape")
    p.get_by_role("button", name="Kegiatan").first.click()
    assert "Kirana" in p.locator(".consent-panel > div").nth(1).inner_text()

    a.switch("Bunda Anindya")
    p.get_by_role("button", name="Laporan", exact=True).click()
    p.get_by_role("button", name="Baca di aplikasi").click()
    assert NO_PHOTO in a.main_text()


def test_policy_drafted_by_admin_approved_by_principal(app):
    a = app("admin")
    p = a.page
    p.get_by_role("button", name="Privasi & data").first.click()
    p.get_by_role("tab", name="Kebijakan").click()
    p.fill("#po-retentionPhoto", "Dihapus 1 tahun setelah anak lulus")
    p.get_by_role("button", name="Simpan draf").click()
    p.get_by_role("button", name="Ajukan ke Kepala Sekolah").click()
    a.switch("Ibu Hartini")
    p.get_by_role("button", name="Kebijakan data").first.click()
    p.get_by_role("button", name="Setujui kebijakan ini").click()
    assert p.locator(".page .pill").first.inner_text() == "Disetujui"


def test_outbound_messages_are_generic(app):
    a = app("guru")
    p = a.page
    p.get_by_role("button", name="Kehadiran").first.click()
    p.get_by_role("button", name=re.compile("Tandai semua hadir")).click()
    p.get_by_role("group", name="Kehadiran Kirana").get_by_role("button", name="Tidak hadir").click()
    p.get_by_role("button", name="Sakit").click()
    p.get_by_role("button", name="Simpan kehadiran").click()
    a.switch("Bunda Anindya")
    p.get_by_role("button", name="Akun").first.click()
    p.get_by_role("button", name=re.compile("^Notifikasi")).click()
    # Simulated WhatsApp/email texts must never contain the child's name or the absence reason.
    outbox = p.locator(".list").last.inner_text()
    assert "Kirana" not in outbox and "Sakit" not in outbox
    assert "simulasi" in a.main_text().lower()
