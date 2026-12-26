(()=>{
// Menghubungkan halaman toko ke Supabase: produk, nama store, akun, saldo, auto order.
const db=supabase.createClient(SB_URL,SB_KEY);let saya=null,toko=null;
// Tampilan tetap dari web lama; produk dan nama store selalu dari dashboard admin.
const asli=render;render=function(){if(toko){S.produk=toko.produk;S.projectFile=toko.projectFile;S.toko.nama=toko.nama}asli()};
async function muatProduk(){
const [p,t,{data:{user:u}}]=await Promise.all([db.from("dw_produk").select("*").eq("aktif",true).order("id"),db.from("dw_toko").select("nama").single(),db.auth.getUser()]);
saya=u?(await db.from("dw_profil").select("*").eq("id",u.id).single()).data:null;
if(p.error||t.error){alertBox("Toko gagal dimuat. Coba muat ulang.");return}
const ubah=x=>({db:x.id,nama:x.nama,kategori:x.kategori,ikon:x.jenis=="projectFile"?"📁":"🛍️",gambar:x.gambar,harga:x.harga,hargaCoret:0,stok:x.stok,terjual:x.terjual,deskripsi:x.deskripsi,varian:[]});
toko={produk:p.data.filter(x=>x.jenis=="produk").map(ubah),projectFile:p.data.filter(x=>x.jenis=="projectFile").map(ubah),nama:t.data.nama};
user=saya?rp(saya.saldo):"";render()}
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,stop=()=>e.stopImmediatePropagation();
if(d.p){stop();const x=d.p[0]=="f"?S.projectFile[d.p.slice(1)]:S.produk[d.p];modal(`${x.gambar?`<img class="sampul" src="${E(x.gambar)}" alt="">`:""}<h2>${E(x.nama)}</h2><p class="desk">${E(x.deskripsi)}</p><p>${rp(x.harga)}, sisa ${x.stok}</p><button class="p" data-beli="${x.db}" ${x.stok>0?"":"disabled"}>Beli pakai saldo</button>`)}
if(d.act=="akun"){stop();modal(saya?`<h2>Akun</h2><p>${E(saya.email)}<br>Saldo: ${rp(saya.saldo)}</p><button data-act="b_riwayatku">Pesanan saya</button> <button data-act="b_logout">Keluar</button> `:`<h2>Masuk / daftar</h2><input id="em" type="email" placeholder="Email"><input id="pw" type="password" placeholder="Password"><button class="p" data-act="b_login">Masuk</button> <button data-act="b_daftar">Daftar</button><p id="ket"></p>`)}
if(d.act=="b_login"||d.act=="b_daftar"){const c={email:$("#em").value,password:$("#pw").value},r=await(d.act=="b_login"?db.auth.signInWithPassword(c):db.auth.signUp(c));if(r.error)$("#ket").textContent=r.error.message;else if(!r.data.session)$("#ket").textContent="Cek email untuk konfirmasi.";else{dlg.close();muatProduk()}}
if(d.act=="b_logout"){await db.auth.signOut();dlg.close();muatProduk()}
if(d.act=="b_riwayatku"){const r=await db.from("dw_order").select("*").eq("user_id",saya.id).order("id",{ascending:false});modal(`<h2>Pesanan saya</h2>`+((r.data||[]).map(o=>`<p class="desk"><b>${E(o.nama)}</b> ${rp(o.harga)}\n${E(o.isi)}</p>`).join("")||"<p>Belum ada pesanan.</p>"))}
if(d.beli){stop();if(!saya)return alertBox("Masuk dulu lewat tombol di atas.");b.disabled=true;const r=await db.rpc("dw_beli",{p:+d.beli});if(r.error)return alertBox(r.error.message);await muatProduk();modal(`<h2>Pembelian berhasil</h2><p class="desk">${E(r.data)}</p>`)}
},true);
muatProduk();
})();
