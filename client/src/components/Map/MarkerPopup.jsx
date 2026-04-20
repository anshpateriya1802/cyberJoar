export default function MarkerPopup({ point }) {
  const sourceLabels = {
    csv: 'CSV Import',
    json: 'JSON Import',
    image: 'Image Upload',
    manual: 'Manual Entry',
  };

  // Build proper image URL 
  // In dev mode, /uploads/... is proxied to localhost:3001 by Vite
  // For absolute URLs (http://...), use as-is
  let imageUrl = null;
  if (point.imageUrl) {
    if (point.imageUrl.startsWith('http')) {
      imageUrl = point.imageUrl;
    } else {
      // Relative path like /uploads/abc.png — works via Vite proxy
      imageUrl = point.imageUrl;
    }
  }

  return (
    <div className="marker-popup">
      {imageUrl && (
        <img
          src={imageUrl}
          alt={point.title}
          className="marker-popup__image"
          loading="lazy"
          onError={(e) => { 
            e.target.style.display = 'none'; 
          }}
        />
      )}
      <div className="marker-popup__body">
        <span className={`marker-popup__source marker-popup__source--${point.source}`}>
          {sourceLabels[point.source] || point.source}
        </span>
        <h3 className="marker-popup__title">{point.title}</h3>
        {point.description && (
          <p className="marker-popup__description">{point.description}</p>
        )}
        <p className="marker-popup__coords">
          📍 {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}
        </p>
      </div>
    </div>
  );
}
