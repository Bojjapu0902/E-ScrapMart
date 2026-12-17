import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sellRequestsApi } from '../services/api';
import StepIndicator from '../components/post/StepIndicator';
import { CheckCircle, LockIcon, BoltIcon, PhoneIcon, UploadIcon, ArrowLeft, ArrowRight, ChevronRight } from '../components/common/Icons';
import CategoryStep  from '../components/post/steps/CategoryStep';
import DetailsStep   from '../components/post/steps/DetailsStep';
import MediaStep     from '../components/post/steps/MediaStep';
import ContactStep   from '../components/post/steps/ContactStep';
import PreviewStep   from '../components/post/steps/PreviewStep';
import { motion, AnimatePresence } from 'framer-motion';

const INITIAL_FORM = {
  category:    '',
  subcategory: '',
  title:       '',
  description: '',
  price:       '',
  unit:        'kg',
  weight:      '',
  minOrder:    '',
  condition:   'Working',
  images:      [],
  name:        '',
  phone:       '',
  email:       '',
  city:        '',
  area:        '',
  address:     '',
  pincode:     '',
  lat:         null,
  lng:         null,
  pickup:      'Pickup Only',
};

export default function PostAdPage() {
  const { dispatch, currentUser } = useApp();
  const navigate                  = useNavigate();
  const [step, setStep]           = useState(1);
  const [form, setForm]           = useState(() => ({
    ...INITIAL_FORM,
    name:  currentUser?.name  || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || '',
  }));
  const [submitted,        setSubmitted]        = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [errors,           setErrors]           = useState({});
  const [publishing,       setPublishing]       = useState(false);

  const update = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    if (errors[key]) setErrors(e => ({ ...e, [key]: '' }));
  };

  /* Validation per step */
  const validate = () => {
    const e = {};
    if (step === 1 && !form.category)     e.category = 'Please select a category';
    if (step === 2) {
      if (!form.title.trim())       e.title       = 'Title is required';
      if (!form.description.trim()) e.description = 'Description is required';
    }
    if (step === 3) {
      if (form.images.length === 0) e.images = 'At least one photo is required';
    }
    if (step === 4) {
      if (!form.name.trim())  e.name  = 'Name is required';
      if (!form.phone || form.phone.length < 10) e.phone = 'Valid 10-digit phone required';
      if (!form.city)         e.city  = 'City is required';
      if (!form.address?.trim()) e.address = 'Full address is required';
      if (!form.area?.trim())    e.area    = 'Area / locality is required';
      if (!form.pincode || form.pincode.length < 6) e.pincode = 'Valid 6-digit PIN code is required';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate()) return;
    setStep(s => s + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const back = () => {
    setStep(s => s - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const publish = async () => {
    if (!validate()) return;
    setPublishing(true);
    try {
      await sellRequestsApi.create({
        ...form,
        price: Number(form.price) || 0,
      });
      dispatch({ type: 'ADD_NOTIFICATION', payload: { type: 'success', message: `"${form.title}" submitted for review!` } });
      setSubmitted(true);
      setShowSuccessPopup(true);
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to post listing. Please try again.' });
    } finally {
      setPublishing(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setSubmitted(false);
    setShowSuccessPopup(false);
    setStep(1);
    setForm({ ...INITIAL_FORM, name: currentUser?.name || '', phone: currentUser?.phone || '', email: currentUser?.email || '' });
  };

  /* ── Render ── */
  return (
    <>
      {/* ── Post-success popup ── */}
      <AnimatePresence>
        {showSuccessPopup && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.55)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1,    y: 0  }}
              exit={{    opacity: 0, scale: 0.94, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            >
              {/* Green header band */}
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 px-6 pt-7 pb-8 text-center relative">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <svg className="w-9 h-9 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <h2 className="text-white font-black text-xl leading-tight">Ad Submitted!</h2>
                <p className="text-green-100 text-sm mt-1">Your listing is now under admin review</p>
              </div>

              <div className="px-6 py-5 space-y-4">
                {/* Listing summary */}
                <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Title</span>
                    <span className="font-semibold text-gray-900 text-right max-w-[200px] truncate">{form.title}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Price</span>
                    <span className="font-bold text-primary">₹{form.price} / {form.unit}</span>
                  </div>
                  {form.city && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Location</span>
                      <span className="font-medium text-gray-800">{form.area ? `${form.area}, ` : ''}{form.city}</span>
                    </div>
                  )}
                </div>

                {/* Info callout */}
                <div className="flex gap-3 bg-blue-50 border border-blue-100 rounded-2xl p-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div>
                    <p className="font-bold text-blue-900 text-sm">You're in control</p>
                    <p className="text-blue-700 text-sm mt-1 leading-relaxed">
                      You can <strong>edit</strong> or <strong>delete</strong> your post anytime while it's
                      <span className="font-medium"> Under Review</span>.
                      Once the admin takes action (Pending, Accept, or Reject), both options will be locked.
                    </p>
                  </div>
                </div>

                {/* Steps indicator */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { icon: '📋', label: 'Submitted', done: true  },
                    { icon: '🔍', label: 'Under Review', done: false },
                    { icon: '✅', label: 'Goes Live', done: false },
                  ].map(s => (
                    <div key={s.label} className={`rounded-xl py-2.5 px-1 ${s.done ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-100'}`}>
                      <div className="text-lg mb-0.5">{s.icon}</div>
                      <p className={`text-[10px] font-semibold ${s.done ? 'text-green-700' : 'text-gray-500'}`}>{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex gap-2.5 pt-1">
                  <button
                    onClick={() => { setShowSuccessPopup(false); navigate('/profile'); }}
                    className="flex-1 bg-primary text-white font-bold py-2.5 rounded-xl text-sm hover:brightness-110 transition"
                  >
                    View My Ads
                  </button>
                  <button
                    onClick={resetForm}
                    className="flex-1 border border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-sm hover:bg-gray-50 transition"
                  >
                    Post Another
                  </button>
                </div>
                <button
                  onClick={() => setShowSuccessPopup(false)}
                  className="w-full text-center text-xs text-gray-400 hover:text-gray-600 transition py-1"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Success screen (shown after popup is dismissed) ── */}
      {submitted && !showSuccessPopup && (
        <div className="page-container max-w-xl mx-auto text-center py-12 animate-fadeIn">
          <div className="w-24 h-24 bg-green-100 rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-inner">
            <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-2xl font-black text-ink mb-2">Request Submitted!</h2>
          <p className="text-ink-muted mb-6">Your sell request has been received and is under review. You'll be notified once it goes live.</p>

          <div className="bg-surface-page border border-line rounded-2xl p-5 mb-8 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-ink-muted">Title</span>
              <span className="font-semibold text-ink text-right max-w-xs line-clamp-1">{form.title}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink-muted">Price</span>
              <span className="font-bold text-primary">₹{form.price} / {form.unit}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink-muted">Location</span>
              <span className="font-medium">{form.area ? `${form.area}, ` : ''}{form.city}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/listings')} className="btn-primary justify-center">Browse Listings</button>
            <button onClick={resetForm} className="btn-secondary justify-center">Sell Another Appliance</button>
          </div>
        </div>
      )}

      {/* ── Multi-step form ── */}
      {!submitted && (
    <div className="page-container max-w-2xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm text-ink-muted mb-6">
        <Link to="/" className="hover:text-primary">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-ink font-medium">Sell Appliance</span>
      </div>

      <h1 className="text-2xl font-black text-gray-900 mb-6">Sell Your Old Appliance — Free &amp; Easy</h1>

      <StepIndicator current={step} />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            {step === 1 && <CategoryStep  form={form} onChange={update} />}
            {step === 2 && <DetailsStep   form={form} onChange={update} />}
            {step === 3 && <MediaStep     images={form.images} onChange={v => update('images', v)} category={form.category} />}
            {step === 4 && <ContactStep   form={form} onChange={update} />}
            {step === 5 && <PreviewStep   form={form} />}
          </motion.div>
        </AnimatePresence>

        {/* Error summary */}
        {Object.keys(errors).length > 0 && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600">
            {Object.values(errors).map(e => <div key={e}>• {e}</div>)}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-5 border-t border-gray-100">
          <button
            type="button"
            onClick={step > 1 ? back : () => navigate('/')}
            className="btn-secondary"
          >
            <ArrowLeft className="w-4 h-4" /> {step > 1 ? 'Back' : 'Cancel'}
          </button>

          <div className="flex items-center gap-2 text-xs text-ink-subtle">
            Step {step} of 5
          </div>

          {step < 5 ? (
            <button type="button" onClick={next} className="btn-primary">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" onClick={publish} disabled={publishing} className="btn-accent disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2">
              {publishing
                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Publishing…</>
                : <><UploadIcon className="w-4 h-4" /> Publish Ad</>

              }
            </button>
          )}
        </div>
        {errors.submit && (
          <p className="text-red-500 text-sm text-center mt-3">{errors.submit}</p>
        )}
      </div>


      {/* Trust indicators */}
      <div className="flex flex-wrap gap-4 justify-center mt-5 text-xs text-ink-subtle">
        <span className="flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5 text-green-500" /> Free to post</span>
        <span className="flex items-center gap-1"><LockIcon className="w-3.5 h-3.5" /> Privacy protected</span>
        <span className="flex items-center gap-1"><BoltIcon className="w-3.5 h-3.5 text-accent-yellow" /> Live in 15 minutes</span>
        <span className="flex items-center gap-1"><PhoneIcon className="w-3.5 h-3.5" /> SMS confirmation</span>
      </div>
    </div>
      )}
    </>
  );
}
