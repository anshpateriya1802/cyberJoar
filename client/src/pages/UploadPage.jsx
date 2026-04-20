import { useState, useCallback, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { uploadCSV, uploadJSON, uploadImage } from '../services/api';

function DropZoneCard({ type, onUploadComplete }) {
  const [progress, setProgress] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  // Image-specific metadata
  const [imageMeta, setImageMeta] = useState({
    title: '',
    latitude: '',
    longitude: '',
    description: '',
    category: '',
  });
  const [selectedFile, setSelectedFile] = useState(null);

  // Create preview URL for selected image
  const previewUrl = useMemo(() => {
    if (type === 'image' && selectedFile) {
      return URL.createObjectURL(selectedFile);
    }
    return null;
  }, [selectedFile, type]);

  const config = {
    csv: {
      icon: '📊',
      title: 'CSV Upload',
      desc: 'Import data from CSV spreadsheets',
      accept: { 'text/csv': ['.csv'] },
      hint: 'Columns: title, latitude, longitude, description, category',
    },
    json: {
      icon: '🔮',
      title: 'JSON Upload',
      desc: 'Import data from JSON files',
      accept: { 'application/json': ['.json'] },
      hint: 'Array or single object with title, latitude, longitude',
    },
    image: {
      icon: '🖼️',
      title: 'Image Upload',
      desc: 'Upload geo-tagged images',
      accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
      hint: 'JPG, PNG, or WebP — max 10MB',
    },
  };

  const c = config[type];

  const handleUpload = useCallback(async (file, meta) => {
    try {
      setUploading(true);
      setResult(null);
      setProgress(0);

      let res;
      if (type === 'csv') {
        res = await uploadCSV(file, setProgress);
      } else if (type === 'json') {
        res = await uploadJSON(file, setProgress);
      } else if (type === 'image') {
        res = await uploadImage(file, meta, setProgress);
      }

      setResult({ success: true, data: res });
      setProgress(100);
      toast.success(res.message || 'Upload successful!');
      setSelectedFile(null);
      setImageMeta({ title: '', latitude: '', longitude: '', description: '', category: '' });

      if (onUploadComplete) onUploadComplete();
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Upload failed';
      setResult({ success: false, error: msg });
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  }, [type, onUploadComplete]);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length === 0) return;
    const file = acceptedFiles[0];

    if (type === 'image') {
      setSelectedFile(file);
      setResult(null);
      setProgress(null);

      // Auto-detect current browser location
      if (navigator.geolocation) {
        toast.loading('Detecting location...', { id: 'geo-toast' });
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setImageMeta(prev => ({
              ...prev,
              latitude: prev.latitude ? prev.latitude : position.coords.latitude.toFixed(6),
              longitude: prev.longitude ? prev.longitude : position.coords.longitude.toFixed(6),
            }));
            toast.success('Location auto-detected!', { id: 'geo-toast' });
          },
          (err) => {
            console.warn('Geolocation failed:', err);
            toast.error('Could not auto-detect location. Please enter manually.', { id: 'geo-toast' });
          },
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }
    } else {
      handleUpload(file);
    }
  }, [type, handleUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: c.accept,
    maxFiles: 1,
    disabled: uploading,
  });

  const handleImageSubmit = () => {
    if (!selectedFile) return;
    handleUpload(selectedFile, imageMeta);
  };

  return (
    <div className="dropzone-card">
      <div className="dropzone-card__header">
        <div className={`dropzone-card__icon dropzone-card__icon--${type}`}>
          {c.icon}
        </div>
        <div>
          <div className="dropzone-card__title">{c.title}</div>
          <div className="dropzone-card__desc">{c.desc}</div>
        </div>
      </div>

      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'dropzone--active' : ''}`}
      >
        <input {...getInputProps()} />

        {/* Show image preview if an image file is selected */}
        {type === 'image' && previewUrl ? (
          <div className="dropzone__preview">
            <img src={previewUrl} alt="Preview" className="dropzone__preview-img" />
            <div className="dropzone__preview-overlay">
              <span className="dropzone__preview-name">{selectedFile.name}</span>
              <span className="dropzone__preview-size">
                {(selectedFile.size / 1024).toFixed(0)} KB — Click to change
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="dropzone__icon">
              {isDragActive ? '📥' : selectedFile ? '✅' : '📁'}
            </div>
            <p className="dropzone__text">
              {isDragActive
                ? 'Drop it here...'
                : selectedFile
                ? selectedFile.name
                : <>Drag & drop or <strong>browse</strong></>
              }
            </p>
            <p className="dropzone__hint">{c.hint}</p>
          </>
        )}
      </div>

      {/* Image metadata fields */}
      {type === 'image' && selectedFile && !uploading && (
        <div className="image-upload-fields">
          <div className="field">
            <label className="field__label">Title *</label>
            <input
              className="field__input"
              type="text"
              placeholder="Location name"
              value={imageMeta.title}
              onChange={(e) => setImageMeta({ ...imageMeta, title: e.target.value })}
            />
          </div>
          <div className="image-upload-fields__row">
            <div className="field">
              <label className="field__label">Latitude *</label>
              <input
                className="field__input"
                type="number"
                step="any"
                placeholder="28.6139"
                value={imageMeta.latitude}
                onChange={(e) => setImageMeta({ ...imageMeta, latitude: e.target.value })}
              />
            </div>
            <div className="field">
              <label className="field__label">Longitude *</label>
              <input
                className="field__input"
                type="number"
                step="any"
                placeholder="77.2090"
                value={imageMeta.longitude}
                onChange={(e) => setImageMeta({ ...imageMeta, longitude: e.target.value })}
              />
            </div>
          </div>
          <div className="field">
            <label className="field__label">Description</label>
            <input
              className="field__input"
              type="text"
              placeholder="Optional description"
              value={imageMeta.description}
              onChange={(e) => setImageMeta({ ...imageMeta, description: e.target.value })}
            />
          </div>
          <button
            className="upload-btn"
            onClick={handleImageSubmit}
            disabled={!imageMeta.title || !imageMeta.latitude || !imageMeta.longitude}
          >
            Upload Image
          </button>
        </div>
      )}

      {/* Progress bar */}
      {progress !== null && (
        <div className="upload-progress">
          <div className="upload-progress__bar-wrapper">
            <div className="upload-progress__bar" style={{ width: `${progress}%` }} />
          </div>
          <div className="upload-progress__info">
            <span className="upload-progress__filename">
              {selectedFile?.name || 'file'}
            </span>
            <span
              className={`upload-progress__status ${
                result
                  ? result.success
                    ? 'upload-progress__status--success'
                    : 'upload-progress__status--error'
                  : 'upload-progress__status--uploading'
              }`}
            >
              {result
                ? result.success
                  ? `✓ ${result.data?.count ?? 1} imported`
                  : '✗ Failed'
                : `${progress}%`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function UploadPage({ recentPoints = [], onUploadComplete, onDelete }) {
  return (
    <div className="upload-page">
      <div className="upload-page__header">
        <h1 className="upload-page__title">Upload Data</h1>
        <p className="upload-page__subtitle">
          Import data from CSV, JSON files or upload geo-tagged images
        </p>
      </div>

      <div className="upload-page__grid">
        <DropZoneCard type="csv" onUploadComplete={onUploadComplete} />
        <DropZoneCard type="json" onUploadComplete={onUploadComplete} />
        <DropZoneCard type="image" onUploadComplete={onUploadComplete} />
      </div>

      {/* Recent uploads */}
      <div className="recent-uploads">
        <h2 className="recent-uploads__title">
          📋 Recent Data Points
        </h2>
        {recentPoints.length > 0 ? (
          <div className="recent-uploads__list">
            {recentPoints.slice(0, 15).map((p) => (
              <div key={p._id} className="recent-uploads__item">
                {/* Show thumbnail if image source has an imageUrl */}
                {p.imageUrl ? (
                  <img
                    src={p.imageUrl}
                    alt=""
                    className="recent-uploads__item-thumb"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      // Show dot fallback
                      const dot = e.target.nextSibling;
                      if (dot) dot.style.display = 'block';
                    }}
                  />
                ) : null}
                <span
                  className="recent-uploads__item-dot"
                  style={{
                    display: p.imageUrl ? 'none' : 'block',
                    background:
                      p.source === 'csv'
                        ? 'var(--accent-cyan)'
                        : p.source === 'json'
                        ? 'var(--accent-violet)'
                        : p.source === 'image'
                        ? 'var(--accent-amber)'
                        : 'var(--accent-emerald)',
                  }}
                />
                <div className="recent-uploads__item-info">
                  <div className="recent-uploads__item-name">{p.title}</div>
                  <div className="recent-uploads__item-meta">
                    {p.source.toUpperCase()} · {p.latitude.toFixed(3)}, {p.longitude.toFixed(3)}
                    {p.category !== 'general' && ` · ${p.category}`}
                  </div>
                </div>
                {onDelete && (
                  <button
                    className="recent-uploads__item-delete"
                    onClick={() => onDelete(p._id)}
                    title="Delete"
                  >
                    🗑️
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="recent-uploads__empty">
            <p>No data points yet. Upload some data to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
