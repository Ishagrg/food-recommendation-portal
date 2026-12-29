import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import api, { errorText } from "../../api/client.js";
import PointMap from "../../components/PointMap.jsx";
import { buttonStyle, ErrorMessage, Field, Loading } from "../../components/ui.jsx";

const EMPTY = { name: "", address: "", phone: "", openingHours: "", location: null };

export default function ProfilePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(null); // null while loading
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get("/my-restaurant")
      .then(({ data }) => {
        if (!data.restaurant) return setForm(EMPTY);
        const { name, address, phone, openingHours, location } = data.restaurant;
        const [lng, lat] = location.coordinates;
        setForm({ name, address, phone, openingHours, location: { lat, lng } });
      })
      .catch((err) => setError(errorText(err)));
  }, []);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.location) return setError("Choose your restaurant on the map");
    setBusy(true);
    try {
      await api.put("/my-restaurant", form);
      navigate("/restaurant");
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  if (!form) {
    return error ? (
      <div className="mx-auto max-w-4xl p-5">
        <ErrorMessage>{error}</ErrorMessage>
      </div>
    ) : (
      <Loading />
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl px-5 py-6">
      <h1 className="text-4xl">Your restaurant</h1>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <Field id="name" name="name" label="Name" required maxLength="80" value={form.name} onChange={change} />
          <Field id="address" name="address" label="Address" required maxLength="200" value={form.address} onChange={change} />
          <Field id="phone" name="phone" label="Phone" type="tel" required maxLength="20" value={form.phone} onChange={change} />
          <Field
            id="openingHours"
            name="openingHours"
            label="Opening hours"
            placeholder="Every day 10:00 to 21:00"
            required
            maxLength="120"
            value={form.openingHours}
            onChange={change}
          />
        </div>
        <div>
          <p className="mb-1.5 font-medium">Where is it?</p>
          <PointMap
            point={form.location}
            onPick={(location) => {
              setForm({ ...form, location });
              setError("");
            }}
            label="Your restaurant"
            className="h-80 md:h-[21rem]"
          />
          <p className="mt-1.5 text-sm text-muted">{form.location ? "Tap the map to move the pin." : "Tap the map to place the pin."}</p>
        </div>
      </div>
      <div className="mt-6 space-y-4">
        <ErrorMessage>{error}</ErrorMessage>
        <button disabled={busy} className={buttonStyle}>
          {busy ? "Saving" : "Save restaurant"}
        </button>
      </div>
    </form>
  );
}
