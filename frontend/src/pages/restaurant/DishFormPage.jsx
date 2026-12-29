import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import api, { errorText } from "../../api/client.js";
import AllergenPicker from "../../components/AllergenPicker.jsx";
import DishPhoto from "../../components/DishPhoto.jsx";
import LabelledShape from "../../components/LabelledShape.jsx";
import TasteSliders from "../../components/TasteSliders.jsx";
import { buttonStyle, ErrorMessage, Field, Loading, quietButtonStyle, Switch } from "../../components/ui.jsx";
import { CURRENCY } from "../../config.js";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  ingredients: "",
  allergens: [],
  vegetarian: false,
  tastes: { spicy: 0, sweet: 0, salty: 0, sour: 0 },
  photo: "",
};

// Used for a new dish (no dishId in the address) and for editing one.
export default function DishFormPage() {
  const { dishId } = useParams();
  const navigate = useNavigate();
  const [savedId, setSavedId] = useState(dishId);
  const [form, setForm] = useState(dishId ? null : EMPTY);
  const [photoFile, setPhotoFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dishId) return;
    api
      .get(`/my-restaurant/dishes/${dishId}`)
      .then(({ data }) => setForm({ ...data.dish, ingredients: data.dish.ingredients.join(", ") }))
      .catch((err) => setError(errorText(err)));
  }, [dishId]);

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  function choosePhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setError("The photo must be smaller than 5 MB");
    setError("");
    setPhotoFile(file);
    setForm({ ...form, photo: URL.createObjectURL(file) }); // show a preview
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    const details = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      ingredients: form.ingredients.split(",").map((item) => item.trim()).filter(Boolean),
      allergens: form.allergens,
      vegetarian: form.vegetarian,
      tastes: form.tastes,
    };

    let id = savedId;
    try {
      if (id) {
        await api.put(`/my-restaurant/dishes/${id}`, details);
      } else {
        const { data } = await api.post("/my-restaurant/dishes", details);
        id = data.dish._id;
        setSavedId(id); // if the photo fails below, "Save" must not add the dish twice
      }
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
      return;
    }

    if (photoFile) {
      try {
        const data = new FormData();
        data.append("photo", photoFile);
        await api.put(`/my-restaurant/dishes/${id}/photo`, data);
      } catch (err) {
        setError(`The dish is saved, but the photo is not. ${errorText(err)}`);
        setBusy(false);
        return;
      }
    }
    navigate("/restaurant");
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
    <div className="mx-auto max-w-4xl px-5 py-6">
      <h1 className="text-4xl">{dishId ? "Edit dish" : "New dish"}</h1>

      <form onSubmit={submit} className="mt-6 space-y-8">
        <div className="grid gap-6 md:grid-cols-[1fr_16rem]">
          <div className="space-y-4">
            <Field id="name" name="name" label="Name" required maxLength="80" value={form.name} onChange={change} />
            <Field id="description" name="description" label="Description" as="textarea" required maxLength="500" value={form.description} onChange={change} />
            <Field id="price" name="price" label={`Price (${CURRENCY})`} type="number" inputMode="decimal" min="1" step="any" required value={form.price} onChange={change} />
            <Field
              id="ingredients"
              name="ingredients"
              label="Ingredients"
              hint="Put a comma between ingredients"
              as="textarea"
              required
              value={form.ingredients}
              onChange={change}
            />
            <Switch checked={form.vegetarian} onChange={(vegetarian) => setForm({ ...form, vegetarian })} label="Vegetarian" />
          </div>

          <div>
            <p className="mb-1.5 font-medium">Photo</p>
            <div className="overflow-hidden rounded-xl">
              <DishPhoto dish={form} />
            </div>
            <label className={`${quietButtonStyle} mt-3 w-full cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink`}>
              {form.photo ? "Change photo" : "Choose photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} className="sr-only" />
            </label>
            <p className="mt-1.5 text-sm text-muted">JPG, PNG or WebP, up to 5 MB</p>
          </div>
        </div>

        <section className="border-t border-line pt-6">
          <h2 className="text-2xl">Taste</h2>
          <div className="mt-4 grid items-center gap-6 md:grid-cols-2">
            <TasteSliders tastes={form.tastes} onChange={(tastes) => setForm({ ...form, tastes })} compact />
            <div className="mx-auto w-full max-w-xs">
              <LabelledShape tastes={form.tastes} />
            </div>
          </div>
        </section>

        <div className="border-t border-line pt-6">
          <AllergenPicker
            legend="Allergens"
            hint="Choose everything this dish contains. After saving, confirm the list on your dishes page."
            selected={form.allergens}
            onChange={(allergens) => setForm({ ...form, allergens })}
          />
        </div>

        <ErrorMessage>{error}</ErrorMessage>
        <div className="flex flex-wrap gap-3">
          <button disabled={busy} className={buttonStyle}>
            {busy ? "Saving" : "Save dish"}
          </button>
          <Link to="/restaurant" className={quietButtonStyle}>
            Cancel
          </Link>
        </div>
      </form>

      {dishId && <DeleteDish dishId={dishId} onError={setError} />}
    </div>
  );
}

// Asks once more before deleting.
function DeleteDish({ dishId, onError }) {
  const navigate = useNavigate();
  const [asking, setAsking] = useState(false);

  async function remove() {
    try {
      await api.delete(`/my-restaurant/dishes/${dishId}`);
      navigate("/restaurant");
    } catch (err) {
      onError(errorText(err));
    }
  }

  return (
    <div className="mt-10 border-t border-line pt-4">
      {asking ? (
        <div className="flex flex-wrap items-center gap-3">
          <p>Delete this dish and its ratings? You cannot undo this.</p>
          <button onClick={remove} className={buttonStyle}>
            Delete dish
          </button>
          <button onClick={() => setAsking(false)} className={quietButtonStyle}>
            Keep it
          </button>
        </div>
      ) : (
        <button onClick={() => setAsking(true)} className="min-h-11 underline underline-offset-4">
          Delete this dish
        </button>
      )}
    </div>
  );
}
