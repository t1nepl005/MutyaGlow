import React, { useState, useEffect } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonButton, IonItem, IonLabel, IonInput, IonTextarea, IonSelect, IonSelectOption,
  IonToggle, IonSpinner, IonIcon, useIonAlert
} from '@ionic/react';
import { camera, imageOutline, trash } from 'ionicons/icons';
import { useParams, useHistory } from 'react-router-dom';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { 
  getAdminProduct, createProduct, updateProduct, 
  softDeleteProduct, uploadProductImage, CreateProductData 
} from '../../services/adminProductsApi';
import { VALID_CATEGORY_SLUGS, VALID_PRODUCT_TAGS } from '../../types/admin';
import { useFeedback } from '../../hooks/useFeedback';

const CATEGORY_MAP: Record<string, string> = {
  'skincare': 'Skincare',
  'makeup': 'Makeup',
  'haircare': 'Haircare',
  'bodycare': 'Bodycare',
  'fragrances': 'Fragrances',
  'nailcare': 'Nailcare',
  'tools-accessories': 'Tools & Accessories',
};

const AdminProductFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const isEdit = id !== 'new';

  const [presentAlert] = useIonAlert();
  const { showFeedback } = useFeedback();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [priceDisplay, setPriceDisplay] = useState(''); // What the user types/sees
  const [priceCentavos, setPriceCentavos] = useState(0); // What is sent to the server
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [categorySlug, setCategorySlug] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [stock, setStock] = useState<number>(0);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    if (isEdit) {
      loadProduct();
    }
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const prod = await getAdminProduct(id);
      setName(prod.name);
      setPriceCentavos(prod.price);
      setPriceDisplay((prod.price / 100).toString()); // Simple display for input value
      setDescription(prod.description);
      setImageUrl(prod.image);
      setCategorySlug(prod.category_slug);
      setTags(prod.tags);
      setStock(prod.stock);
      setAvailable(prod.available);
    } catch (err: any) {
      presentAlert({
        header: 'Error',
        message: err.message || 'Failed to load product',
        buttons: ['OK']
      });
      history.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handlePriceChange = (val: string | null | undefined) => {
    const raw = val || '';
    setPriceDisplay(raw);
    const num = parseFloat(raw);
    if (!isNaN(num) && num > 0) {
      setPriceCentavos(Math.round(num * 100));
    } else {
      setPriceCentavos(0);
    }
  };

  const handleCamera = async () => {
    try {
      const photo = await Camera.getPhoto({
        quality: 85,
        allowEditing: true,
        resultType: CameraResultType.Base64,
        source: CameraSource.Prompt,
      });
      if (!photo.base64String) return;
      setUploading(true);
      const result = await uploadProductImage(photo.base64String);
      setImageUrl(result.url);
    } catch (err: any) {
      if (err.message !== 'User cancelled photos app') {
        showFeedback({ message: err.message, color: 'danger', haptic: 'error' });
      }
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showFeedback({ message: 'File must be under 10 MB', color: 'danger', haptic: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      setUploading(true);
      try {
        const result = await uploadProductImage(base64);
        setImageUrl(result.url);
      } catch (err: any) {
        showFeedback({ message: err.message, color: 'danger', haptic: 'error' });
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!name.trim()) return showFeedback({ message: 'Name is required', color: 'danger', haptic: 'error' });
    if (priceCentavos <= 0) return showFeedback({ message: 'Valid price is required', color: 'danger', haptic: 'error' });
    if (!categorySlug) return showFeedback({ message: 'Category is required', color: 'danger', haptic: 'error' });
    if (stock < 0) return showFeedback({ message: 'Stock cannot be negative', color: 'danger', haptic: 'error' });

    const categoryName = CATEGORY_MAP[categorySlug] || categorySlug;

    const formData: CreateProductData = {
      name: name.trim(),
      price: priceCentavos,
      description: description.trim(),
      image: imageUrl,
      category: categoryName,
      category_slug: categorySlug,
      tags,
      stock,
      available,
    };

    try {
      setSaving(true);
      if (isEdit) {
        await updateProduct(id, formData);
        showFeedback({ message: 'Product updated!', color: 'success', haptic: 'success' });
        history.goBack();
      } else {
        await createProduct(formData);
        showFeedback({ message: 'Product created!', color: 'success', haptic: 'success' });
        history.replace('/admin/products');
      }
    } catch (err: any) {
      const details = err.response?.data?.details;
      const msg = details ? details.join('\n') : (err.response?.data?.error || err.message);
      presentAlert({ header: 'Error', message: msg, buttons: ['OK'] });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    presentAlert({
      header: 'Soft Delete Product',
      message: 'This hides the product from the catalog. Are you sure?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            try {
              setSaving(true);
              await softDeleteProduct(id);
              showFeedback({ message: 'Product hidden', haptic: 'success' });
              history.replace('/admin/products');
            } catch (err: any) {
              presentAlert({ header: 'Error', message: err.message, buttons: ['OK'] });
            } finally {
              setSaving(false);
            }
          }
        }
      ]
    });
  };

  if (loading) {
    return (
      <IonPage>
        <IonHeader><IonToolbar><IonTitle>Loading...</IonTitle></IonToolbar></IonHeader>
        <IonContent className="ion-padding ion-text-center">
          <IonSpinner name="crescent" style={{ marginTop: '40vh' }} />
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/admin/products" />
          </IonButtons>
          <IonTitle style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-rosemary-gold)' }}>
            {isEdit ? 'Edit Product' : 'New Product'}
          </IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleSubmit} disabled={saving || uploading} color="primary" fill="solid" className="mr-2 rounded">
              {saving ? <IonSpinner name="crescent" /> : 'Save'}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="bg-alabaster">
        <div className="max-w-2xl mx-auto p-4 space-y-4">
          
          {/* Image Section */}
          <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col items-center">
            <div className="w-32 h-32 rounded-lg bg-gray-100 mb-4 flex items-center justify-center overflow-hidden border">
              {uploading ? (
                <IonSpinner name="crescent" />
              ) : imageUrl ? (
                <img src={imageUrl} alt="Product preview" className="w-full h-full object-cover" />
              ) : (
                <IonIcon icon={imageOutline} className="text-4xl text-gray-400" />
              )}
            </div>
            
            <div className="flex gap-2">
              <IonButton fill="outline" onClick={handleCamera} disabled={uploading}>
                <IonIcon slot="start" icon={camera} /> Take Photo
              </IonButton>
              <div className="relative">
                <IonButton fill="outline" disabled={uploading}>
                  Choose File
                </IonButton>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={uploading}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <IonItem lines="full">
              <IonLabel position="stacked">Product Name <span className="text-red-500">*</span></IonLabel>
              <IonInput 
                value={name} 
                onIonInput={e => setName(e.detail.value!)} 
                placeholder="e.g. Luminous Glow Serum"
              />
            </IonItem>

            <IonItem lines="full">
              <IonLabel position="stacked">Price (₱) <span className="text-red-500">*</span></IonLabel>
              <IonInput 
                type="number"
                step="0.01"
                min="0"
                value={priceDisplay}
                onIonInput={e => handlePriceChange(e.detail.value)}
                placeholder="0.00"
              />
              {priceCentavos > 0 && (
                <p slot="helper" className="text-xs text-gray-500 mt-1">
                  Stored as {priceCentavos} centavos
                </p>
              )}
            </IonItem>

            <IonItem lines="full">
              <IonLabel position="stacked">Category <span className="text-red-500">*</span></IonLabel>
              <IonSelect value={categorySlug} onIonChange={e => setCategorySlug(e.detail.value)}>
                {VALID_CATEGORY_SLUGS.map(slug => (
                  <IonSelectOption key={slug} value={slug}>{CATEGORY_MAP[slug]}</IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>

            <IonItem lines="full">
              <IonLabel position="stacked">Tags</IonLabel>
              <IonSelect multiple={true} value={tags} onIonChange={e => setTags(e.detail.value)}>
                {VALID_PRODUCT_TAGS.map(tag => (
                  <IonSelectOption key={tag} value={tag}>{tag}</IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>

            <IonItem lines="full">
              <IonLabel position="stacked">Stock <span className="text-red-500">*</span></IonLabel>
              <IonInput 
                type="number"
                min="0"
                value={stock}
                onIonInput={e => setStock(parseInt(e.detail.value!) || 0)}
              />
            </IonItem>

            <IonItem lines="full">
              <IonLabel position="stacked">Description</IonLabel>
              <IonTextarea 
                value={description}
                onIonInput={e => setDescription(e.detail.value!)}
                rows={4}
                placeholder="Product description..."
              />
            </IonItem>

            <IonItem lines="none">
              <IonLabel>Available to Public</IonLabel>
              <IonToggle checked={available} onIonChange={e => setAvailable(e.detail.checked)} />
            </IonItem>
          </div>

          {isEdit && (
            <IonButton expand="block" color="danger" fill="outline" onClick={handleDelete} className="mt-8">
              <IonIcon slot="start" icon={trash} /> Soft Delete Product
            </IonButton>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default AdminProductFormPage;
