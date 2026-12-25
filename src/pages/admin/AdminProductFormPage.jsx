import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon, Plus, Save, Trash2, Upload } from 'lucide-react';
import { fetchProductById, uploadProductImage } from '../../api/productService';
import { useProducts } from '../../contexts/ProductContext';
import { useCategories } from '../../contexts/CategoryContext';
import { galleryImages } from '../../data/media';
import { assetUrl } from '../../utils/assetUrl';

const PRESET_PHOTOS = galleryImages.slice(0, 8);
const BADGE_PRESETS = [
  'Bestseller',
  'Most loved',
  'Eggless',
  'New Arrival',
  'Limited Edition',
  'Made to Order',
];

const emptyVariant = (index = 0) => ({
  title: index === 0 ? 'Standard' : '',
  image: '',
});

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { saveProduct } = useProducts();
  const { categories } = useCategories();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category_slug: 'cream',
    badge: '',
    image: '',
  });
  const [variants, setVariants] = useState([emptyVariant(0)]);
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingVariantIdx, setUploadingVariantIdx] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    fetchProductById(id).then((prod) => {
      if (!prod) return;
      setForm({
        title: prod.title || '',
        description: prod.description || '',
        category_slug: prod.category_slug || 'cakes',
        badge: prod.badge || '',
        image: prod.image || '',
      });
      if (Array.isArray(prod.variants) && prod.variants.length > 0) {
        setVariants(
          prod.variants.map((v) =>
            typeof v === 'string'
              ? { title: v, image: '' }
              : {
                  title: v.title || v.name || 'Standard',
                  image: v.image || '',
                },
          ),
        );
      }
    });
  }, [id, isEdit]);

  const updateField = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const updateVariant = (idx, key, val) => {
    setVariants((list) => list.map((v, i) => (i === idx ? { ...v, [key]: val } : v)));
  };

  const addVariant = () => setVariants((list) => [...list, emptyVariant(list.length)]);

  const removeVariant = (idx) =>
    setVariants((list) => (list.length > 1 ? list.filter((_, i) => i !== idx) : list));

  const handleMainImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMain(true);
    setError('');
    try {
      const url = await uploadProductImage(file, 1200);
      setForm((f) => ({ ...f, image: url }));
    } catch (err) {
      setError(err?.message || 'Image upload failed.');
    } finally {
      setUploadingMain(false);
    }
  };

  const handleVariantImageUpload = (idx) => async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVariantIdx(idx);
    setError('');
    try {
      const url = await uploadProductImage(file, 1000);
      updateVariant(idx, 'image', url);
    } catch (err) {
      setError(err?.message || 'Variant image upload failed.');
    } finally {
      setUploadingVariantIdx(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const normalizedVariants = variants
        .filter((v) => v.title.trim())
        .map((v) => ({
          title: v.title.trim(),
          image: v.image.trim() || '',
        }));

      await saveProduct({
        id: isEdit ? id : undefined,
        title: form.title,
        description: form.description,
        category_slug: form.category_slug,
        price_in_cents: 0,
        sale_price_in_cents: null,
        inventory_quantity: 0,
        manage_inventory: false,
        badge: form.badge,
        image: form.image,
        variants: normalizedVariants,
      });
      navigate('/admin/products');
    } catch (err) {
      setError(err?.message || 'Save failed.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  const submitLabel = saving
    ? 'Saving…'
    : isEdit
      ? 'Save Changes'
      : 'Publish Product';

  return (
    <form id="admin-product-form" onSubmit={handleSubmit}>
      <div className="apf-topbar">
        <div className="apf-topbar__left">
          <Link to="/admin/products" className="apf-back-btn">
            <ArrowLeft size={14} /> Back
          </Link>
          <h1>{isEdit ? 'Edit Product' : 'Create New Product'}</h1>
        </div>
        <button
          type="submit"
          className="apf-publish-btn"
          disabled={saving || uploadingMain || uploadingVariantIdx !== null}
        >
          <Save size={15} /> {submitLabel}
        </button>
      </div>

      {error && <div className="cod-alert cod-alert--error">{error}</div>}

      <div className="apf-grid">
        {/* Left Column */}
        <div className="apf-col">
          {/* Card 1: Basic Information */}
          <section className="apf-card">
            <h2 className="apf-card__title">Basic Information</h2>
            <label className="apf-field">
              <span>Product Title *</span>
              <input
                required
                value={form.title}
                onChange={updateField('title')}
                placeholder="e.g. Truffle Chocolate Cake"
              />
            </label>
            <label className="apf-field">
              <span>Product Description</span>
              <textarea
                value={form.description}
                onChange={updateField('description')}
                placeholder="Describe flavours, layers, size, eggless finish, and packaging details…"
              />
            </label>
          </section>

          {/* Card 2: Variants & Options */}
          <section className="apf-card">
            <div className="apf-card__head">
              <h2 className="apf-card__title">Variants &amp; Options ({variants.length})</h2>
              <button type="button" className="apf-add-variant-btn" onClick={addVariant}>
                <Plus size={14} /> Add Variant
              </button>
            </div>

            <div className="apf-variants-list">
              {variants.map((v, idx) => (
                <div key={idx} className="apf-variant-box">
                  <div className="apf-variant-box__head">
                    <strong>
                      Variant #{idx + 1}: {v.title || 'Untitled'}
                    </strong>
                    {variants.length > 1 && (
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => removeVariant(idx)}
                        aria-label={`Remove variant ${idx + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <label className="apf-field">
                    <span>Option Name / Finish</span>
                    <input
                      value={v.title}
                      onChange={(e) => updateVariant(idx, 'title', e.target.value)}
                      placeholder="e.g. Eggless (Cream Finish), Eggless (Fondant Finish)"
                    />
                  </label>

                  <div className="apf-variant-media">
                    <div className="apf-variant-media__head">
                      <span>Variant &amp; Option Image</span>
                      <small>
                        {v.image ? 'Custom variant image' : 'Defaulting to main product photo'}
                      </small>
                    </div>
                    <div className="apf-variant-media__row">
                      <div className="apf-variant-thumb">
                        {v.image || form.image ? (
                          <img src={assetUrl(v.image || form.image)} alt={v.title || 'Variant'} />
                        ) : (
                          <ImageIcon size={20} />
                        )}
                      </div>
                      <div className="apf-variant-media__inputs">
                        <input
                          value={v.image}
                          onChange={(e) => updateVariant(idx, 'image', e.target.value)}
                          placeholder="Image URL (e.g. https://...)"
                        />
                        <label className="apf-upload-sm">
                          <Upload size={13} />{' '}
                          {uploadingVariantIdx === idx ? 'Uploading…' : 'Upload Photo'}
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handleVariantImageUpload(idx)}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="apf-col">
          {/* Card 3: Product Image */}
          <section className="apf-card">
            <h2 className="apf-card__title">Product Image *</h2>
            <div className={`apf-image-drop ${form.image ? 'has-image' : ''}`}>
              {form.image ? (
                <img src={assetUrl(form.image)} alt={form.title || 'Product preview'} />
              ) : (
                <div className="apf-image-drop__empty">
                  <ImageIcon size={32} />
                  <span>No image selected</span>
                </div>
              )}
            </div>

            <label className="apf-field">
              <span>Image URL</span>
              <input
                value={form.image}
                onChange={updateField('image')}
                placeholder="/images/cakes/... or https://..."
              />
            </label>

            <label className="apf-upload-full">
              <Upload size={15} /> {uploadingMain ? 'Compressing & Uploading…' : 'Upload Photo From Computer'}
              <input type="file" accept="image/*" hidden onChange={handleMainImageUpload} />
            </label>

            <div className="apf-presets">
              <span className="apf-presets__label">Or Pick from Bakery Preset Photos:</span>
              <div className="apf-presets__grid">
                {PRESET_PHOTOS.map((photo) => (
                  <button
                    type="button"
                    key={photo.src}
                    className={`apf-preset-btn ${form.image === photo.src ? 'is-selected' : ''}`}
                    onClick={() => setForm((f) => ({ ...f, image: photo.src }))}
                    title={photo.title}
                  >
                    <img src={assetUrl(photo.src)} alt={photo.alt} loading="lazy" />
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Card 4: Category & Badge */}
          <section className="apf-card">
            <h2 className="apf-card__title">Category &amp; Badge</h2>
            <label className="apf-field">
              <span>Category *</span>
              <select value={form.category_slug} onChange={updateField('category_slug')}>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="apf-field">
              <span>Product Badge / Ribbon</span>
              <input
                value={form.badge}
                onChange={updateField('badge')}
                placeholder="e.g. Bestseller, Most loved, New"
              />
            </label>

            <div className="apf-badge-pills">
              {BADGE_PRESETS.map((b) => (
                <button
                  type="button"
                  key={b}
                  className={`apf-badge-pill ${form.badge === b ? 'is-active' : ''}`}
                  onClick={() => setForm((f) => ({ ...f, badge: f.badge === b ? '' : b }))}
                >
                  {b}
                </button>
              ))}
            </div>
          </section>

          {/* Card 5: Dark Publish Action Card */}
          <div className="apf-publish-card">
            <button
              type="submit"
              className="apf-publish-btn apf-publish-btn--full"
              disabled={saving || uploadingMain || uploadingVariantIdx !== null}
            >
              <Save size={16} /> {submitLabel}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
