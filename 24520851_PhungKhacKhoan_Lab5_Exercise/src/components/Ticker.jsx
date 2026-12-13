// Thay react-ticker (đã bỏ) bằng @keyframes. Hai bản sao nối nhau để cuộn -50% là liền mạch;
// bản thứ hai ẩn với trình đọc màn hình để không đọc lặp.
export default function Ticker({ text }) {
  return (
    <div className="ticker">
      <div className="ticker-track">
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
      </div>
    </div>
  );
}
