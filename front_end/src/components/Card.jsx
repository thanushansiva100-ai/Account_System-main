import "./Card.css";

export default function Card({ title, value }) {
  return (
    <div className="card-container">
      <h4 className="card-title">{title}</h4>
      <p className="card-value">{value}</p>
    </div>
  );
}
