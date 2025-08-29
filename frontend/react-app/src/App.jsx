import { useState, useEffect } from 'react';
import './App.css';

function App() {
  // Auth & UI
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState(null);
  const [error, setError] = useState('');
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  // Menu toggles
  const [showAddMovieForm, setShowAddMovieForm] = useState(false);
  const [showMovies, setShowMovies] = useState(false);
  const [showWatchlist, setShowWatchlist] = useState(false);

  // Add movie form
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [year, setYear] = useState('');
  const [director, setDirector] = useState('');
  const [duration, setDuration] = useState('');
  const [cast1, setCast1] = useState('');
  const [cast2, setCast2] = useState('');
  const [addMovieMessage, setAddMovieMessage] = useState('');

  // Movies list + edit
  const [movies, setMovies] = useState([]);
  const [editId, setEditId] = useState(null);
  const [eTitle, setETitle] = useState('');
  const [eGenre, setEGenre] = useState('');
  const [eYear, setEYear] = useState('');
  const [eDirector, setEDirector] = useState('');
  const [eDuration, setEDuration] = useState('');
  const [eCast1, setECast1] = useState('');
  const [eCast2, setECast2] = useState('');
  const [updateMessage, setUpdateMessage] = useState('');

  // Watchlist (with meta: watched/rating/comment)
  const [watchlist, setWatchlist] = useState([]);
  const [wlEdits, setWlEdits] = useState({}); // { [movieId]: { watched, rating, comment } }

  const API = 'http://localhost:5145/api';

  // ---- Helpers
  const decodeJwt = (t) => {
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      return payload;
    } catch {
      return null;
    }
  };

  // ---- Auth
  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const err = await res.json(); setError(err.message || 'Login failed'); return;
      }
      const data = await res.json();
      setToken(data.token);
      const payload = decodeJwt(data.token);
      setIsAdmin(payload?.role === 'Admin');
      setMessage('Giriş başarılı!');
    } catch {
      setError('Sunucuya bağlanılamadı.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    try {
      const res = await fetch(`${API}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email }),
      });
      if (!res.ok) {
        const err = await res.json(); setError(err.message || 'Kayıt başarısız.'); return;
      }
      setMessage('Kayıt başarılı. Artık giriş yapabilirsiniz.');
      setRegistering(false);
    } catch {
      setError('Sunucuya bağlanılamadı.');
    }
  };

  const handleLogout = () => {
    setToken(null);
    setUsername(''); setPassword(''); setEmail('');
    setMessage(''); setError('');
    setIsAdmin(false);
    setShowAddMovieForm(false);
    setShowMovies(false);
    setShowWatchlist(false);
    setEditId(null);
  };

  // ---- Movies: Add
  const handleAddMovie = async (e) => {
    e.preventDefault();
    setAddMovieMessage('');
    try {
      const res = await fetch(`${API}/movie`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title,
          genre,
          year: Number.parseInt(year, 10),
          director,
          duration: Number.parseInt(duration, 10),
          cast: [cast1, cast2].filter(Boolean)
        }),
      });
      const ok = res.ok;
      const data = ok ? null : await res.json();
      if (!ok) { setAddMovieMessage(data?.message || 'Ekleme başarısız'); return; }
      setAddMovieMessage('Film başarıyla eklendi!');
      setTitle(''); setGenre(''); setYear(''); setDirector('');
      setDuration(''); setCast1(''); setCast2('');
      if (showMovies) fetchMovies();
    } catch {
      setAddMovieMessage('Sunucuya bağlanılamadı.');
    }
  };

  // ---- Movies: List / Update / Delete
  const fetchMovies = async () => {
    try {
      const res = await fetch(`${API}/movie`);
      if (!res.ok) return;
      const data = await res.json();
      setMovies(data);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    if (token && showMovies) fetchMovies();
  }, [token, showMovies]);

  const startEdit = (m) => {
    setEditId(m.id);
    setETitle(m.title || '');
    setEGenre(m.genre || '');
    setEYear(String(m.year ?? ''));
    setEDirector(m.director || '');
    setEDuration(String(m.duration ?? ''));
    setECast1(m.cast?.[0] || '');
    setECast2(m.cast?.[1] || '');
    setUpdateMessage('');
  };

  const handleUpdateMovie = async (e) => {
    e.preventDefault();
    if (!editId) return;
    setUpdateMessage('');
    try {
      const res = await fetch(`${API}/movie/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          id: editId,
          title: eTitle,
          genre: eGenre,
          year: Number.parseInt(eYear, 10),
          director: eDirector,
          duration: Number.parseInt(eDuration, 10),
          cast: [eCast1, eCast2].filter(Boolean)
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        setUpdateMessage(data?.message || 'Güncelleme başarısız');
        return;
      }
      setUpdateMessage('Film güncellendi.');
      setEditId(null);
      fetchMovies();
    } catch {
      setUpdateMessage('Sunucuya bağlanılamadı.');
    }
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm('Bu filmi silmek istediğinize emin misiniz?')) return;
    try {
      const res = await fetch(`${API}/movie/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data?.message || 'Silme başarısız');
        return;
      }
      fetchMovies();
    } catch {
      alert('Sunucuya bağlanılamadı.');
    }
  };

  // ---- Watchlist (GET/POST/DELETE/PATCH against WatchlistController)
  const fetchWatchlist = async () => {
    try {
      const res = await fetch(`${API}/watchlist`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      setWatchlist(data);
      const pre = {};
      data.forEach(x => {
        pre[x.movie.id] = {
          watched: !!x.watched,
          rating: x.rating ?? '',
          comment: x.comment ?? ''
        };
      });
      setWlEdits(pre);
    } catch { /* ignore */ }
  };

  useEffect(() => {
    if (token && showWatchlist) fetchWatchlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, showWatchlist]);

  const addToWatchlist = async (movieId) => {
    try {
      const res = await fetch(`${API}/watchlist/${movieId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) return;
      if (showWatchlist) fetchWatchlist();
    } catch { /* ignore */ }
  };

  const removeFromWatchlist = async (movieId) => {
    try {
      const res = await fetch(`${API}/watchlist/${movieId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) return;
      fetchWatchlist();
    } catch { /* ignore */ }
  };

  const updateWatchlistItem = async (movieId) => {
    const payload = wlEdits[movieId] || {};
    const body = {
      watched: payload.watched,
      rating: payload.rating === '' ? null : Number(payload.rating),
      comment: payload.comment
    };
    try {
      const res = await fetch(`${API}/watchlist/${movieId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(body)
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err?.message || 'Güncelleme başarısız');
        return;
      }
      fetchWatchlist();
    } catch {
      alert('Sunucuya bağlanılamadı.');
    }
  };

  // ---- Authenticated view
  if (token) {
    return (
      <div className="app-background">
        <div className="form-container">
          <h2>Hoş geldin, {username}!</h2>
          <p>Aşağıdan bir işlem seçin:</p>

          {isAdmin && (
            <button onClick={() => setShowAddMovieForm(!showAddMovieForm)} style={{ marginBottom: '1rem' }}>
              🎬 Film Ekle
            </button>
          )}

          <button
            style={{ marginBottom: '1rem' }}
            onClick={() => { setShowMovies(!showMovies); if (!showMovies) fetchMovies(); }}
          >
            📋 Filmleri Görüntüle
          </button>

          <button
            style={{ marginBottom: '1rem' }}
            onClick={() => { setShowWatchlist(!showWatchlist); if (!showWatchlist) fetchWatchlist(); }}
          >
            📺 İzleme Listesi
          </button>

          <button style={{ marginBottom: '1rem' }}>🔍 Gelişmiş Arama / Filtreleme</button>
          <button style={{ marginBottom: '1rem' }}>📊 İstatistiksel Raporlama</button>
          <button onClick={handleLogout}>🚪 Çıkış Yap</button>

          {/* ADD FORM (Admin) */}
          {isAdmin && showAddMovieForm && (
            <form onSubmit={handleAddMovie} style={{ marginTop: '2rem' }}>
              <h3>Yeni Film Ekle</h3>
              <input placeholder="Başlık" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <input placeholder="Tür" value={genre} onChange={(e) => setGenre(e.target.value)} required />
              <input placeholder="Yıl" type="number" value={year} onChange={(e) => setYear(e.target.value)} required />
              <input placeholder="Süre (dakika)" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} required />
              <input placeholder="Oyuncu 1" value={cast1} onChange={(e) => setCast1(e.target.value)} required />
              <input placeholder="Oyuncu 2" value={cast2} onChange={(e) => setCast2(e.target.value)} required />
              <input placeholder="Yönetmen" value={director} onChange={(e) => setDirector(e.target.value)} required />
              <button type="submit">Ekle</button>
              {addMovieMessage && <p style={{ marginTop: '1rem' }}>{addMovieMessage}</p>}
            </form>
          )}

          {/* MOVIES LIST */}
          {showMovies && (
            <div style={{ marginTop: '2rem' }}>
              <h3>Filmler</h3>
              {movies.length === 0 && <p>Henüz film yok.</p>}
              {movies.map((m) => (
                <div key={m.id} style={{ border: '1px solid #ccc', padding: 10, borderRadius: 6, marginBottom: 10 }}>
                  <div><strong>{m.title}</strong> ({m.year}) • {m.genre}</div>
                  <div>Yönetmen: {m.director} • Süre: {m.duration} dk</div>
                  <div>Oyuncular: {(m.cast || []).join(', ')}</div>

                  <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {!isAdmin && (
                      <button onClick={() => addToWatchlist(m.id)}>➕ İzleme Listeme Ekle</button>
                    )}
                    {isAdmin && (
                      <>
                        <button onClick={() => startEdit(m)}>✏️ Güncelle</button>
                        <button onClick={() => handleDeleteMovie(m.id)}>🗑️ Sil</button>
                      </>
                    )}
                  </div>

                  {isAdmin && editId === m.id && (
                    <form onSubmit={handleUpdateMovie} style={{ marginTop: 10 }}>
                      <h4>Filmi Güncelle</h4>
                      <input placeholder="Başlık" value={eTitle} onChange={(e) => setETitle(e.target.value)} required />
                      <input placeholder="Tür" value={eGenre} onChange={(e) => setEGenre(e.target.value)} required />
                      <input placeholder="Yıl" type="number" value={eYear} onChange={(e) => setEYear(e.target.value)} required />
                      <input placeholder="Süre (dakika)" type="number" value={eDuration} onChange={(e) => setEDuration(e.target.value)} required />
                      <input placeholder="Oyuncu 1" value={eCast1} onChange={(e) => setECast1(e.target.value)} required />
                      <input placeholder="Oyuncu 2" value={eCast2} onChange={(e) => setECast2(e.target.value)} required />
                      <input placeholder="Yönetmen" value={eDirector} onChange={(e) => setEDirector(e.target.value)} required />
                      <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                        <button type="submit">Kaydet</button>
                        <button type="button" onClick={() => setEditId(null)}>Vazgeç</button>
                      </div>
                      {updateMessage && <p style={{ marginTop: 6 }}>{updateMessage}</p>}
                    </form>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* WATCHLIST VIEW */}
          {showWatchlist && (
            <div style={{ marginTop: '2rem' }}>
              <h3>İzleme Listem</h3>
              {watchlist.length === 0 && <p>Listen boş.</p>}
              {watchlist.map((x) => {
                const m = x.movie;
                const edit = wlEdits[m.id] || { watched: false, rating: '', comment: '' };
                return (
                  <div key={m.id} style={{ border: '1px solid #ccc', padding: 10, borderRadius: 6, marginBottom: 10 }}>
                    <div><strong>{m.title}</strong> ({m.year}) • {m.genre}</div>
                    <div>Yönetmen: {m.director} • Süre: {m.duration} dk</div>
                    <div>Oyuncular: {(m.cast || []).join(', ')}</div>

                    <div style={{ marginTop: 8, display: 'grid', gap: 8 }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                          type="checkbox"
                          checked={!!edit.watched}
                          onChange={(e) =>
                            setWlEdits(prev => ({
                              ...prev,
                              [m.id]: { ...edit, watched: e.target.checked }
                            }))
                          }
                        />
                        İzlendi
                      </label>

                      <input
                        type="number"
                        min={1}
                        max={10}
                        placeholder="Puan (1-10)"
                        value={edit.rating}
                        onChange={(e) =>
                          setWlEdits(prev => ({
                            ...prev,
                            [m.id]: { ...edit, rating: e.target.value }
                          }))
                        }
                      />

                      <textarea
                        placeholder="Yorum"
                        value={edit.comment}
                        onChange={(e) =>
                          setWlEdits(prev => ({
                            ...prev,
                            [m.id]: { ...edit, comment: e.target.value }
                          }))
                        }
                        rows={3}
                      />

                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button onClick={() => updateWatchlistItem(m.id)}>💾 Kaydet</button>
                        <button onClick={() => removeFromWatchlist(m.id)}>➖ Listeden Çıkar</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---- Unauthenticated view
  return (
    <div className="app-background">
      <div className="form-container">
        <h2>{registering ? 'Kayıt Ol' : 'Giriş Yap'}</h2>

        <form onSubmit={registering ? handleRegister : handleLogin}>
          <div className="form-group">
            <label>Kullanıcı Adı:</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>

          {registering && (
            <div className="form-group">
              <label>Email:</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          )}

          <div className="form-group">
            <label>Şifre:</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <button type="submit" className="form-button">
            {registering ? 'Kayıt Ol' : 'Giriş Yap'}
          </button>
        </form>

        <div className="toggle-button-container">
          <button
            onClick={() => { setRegistering(!registering); setError(''); setMessage(''); setEmail(''); }}
            className="toggle-button"
          >
            {registering ? 'Giriş Yap' : 'Kayıt Ol'}
          </button>
        </div>

        {error && <p className="error-message">{error}</p>}
        {message && <p className="success-message">{message}</p>}
      </div>
    </div>
  );
}

export default App;
