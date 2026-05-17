"use client";

import { useState, useEffect } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import { DEFAULT_CONFIG } from "@/components/ThemeProvider";
import { Palette, Type, LayoutTemplate, Image as ImageIcon, Save, Bell, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";

const FONT_PAIRS = [
  { name: "Elegant (Parvaaz Default)", heading: "'Cormorant Garamond', serif", body: "'DM Sans', sans-serif" },
  { name: "Modern Minimal", heading: "'Playfair Display', serif", body: "'Inter', sans-serif" },
  { name: "Clean Sans", heading: "'Montserrat', sans-serif", body: "'Open Sans', sans-serif" },
  { name: "Classic Heritage", heading: "'Merriweather', serif", body: "'Lato', sans-serif" },
];

export default function SiteCustomizer() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [activeTab, setActiveTab] = useState("colors");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
  const [heroVideoFile, setHeroVideoFile] = useState<File | null>(null);
  const [storyImageFile, setStoryImageFile] = useState<File | null>(null);
  const [storyVideoFile, setStoryVideoFile] = useState<File | null>(null);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const docRef = doc(db, "siteConfig", "global");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          // Merge with default config to ensure no missing keys if new features are added
          setConfig({ ...DEFAULT_CONFIG, ...docSnap.data() } as any);
        }
      } catch (error) {
        console.error("Failed to fetch site config from Firebase:", error);
        toast.error("Could not connect to database. Using default configuration.");
        // We already have DEFAULT_CONFIG in state, so we just proceed
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handlePublish = async () => {
    setSaving(true);
    toast.loading("Publishing changes...", { id: "publish" });
    try {
      let finalConfig = { ...config };

      // Helper to add timeout to promises to avoid infinite hang on offline Firebase
      const withTimeout = <T,>(promise: Promise<T>, ms: number = 15000) => {
        return Promise.race([
          promise,
          new Promise<T>((_, reject) => setTimeout(() => reject(new Error("Operation timed out. Firebase might not be configured correctly.")), ms))
        ]);
      };

      if (heroImageFile) {
        toast.loading("Uploading hero image...", { id: "publish" });
        const storageRef = ref(storage, `site/hero_${Date.now()}_${heroImageFile.name}`);
        await withTimeout(uploadBytes(storageRef, heroImageFile));
        finalConfig.hero.image = await withTimeout(getDownloadURL(storageRef));
      }
      if (heroVideoFile) {
        toast.loading("Uploading hero video...", { id: "publish" });
        const storageRef = ref(storage, `site/hero_vid_${Date.now()}_${heroVideoFile.name}`);
        await withTimeout(uploadBytes(storageRef, heroVideoFile), 60000); // 60s timeout for video
        finalConfig.hero.video = await withTimeout(getDownloadURL(storageRef));
      }
      if (storyImageFile) {
        toast.loading("Uploading story image...", { id: "publish" });
        const storageRef = ref(storage, `site/story_${Date.now()}_${storyImageFile.name}`);
        await withTimeout(uploadBytes(storageRef, storyImageFile));
        finalConfig.ourStory.image = await withTimeout(getDownloadURL(storageRef));
      }
      if (storyVideoFile) {
        toast.loading("Uploading story video...", { id: "publish" });
        const storageRef = ref(storage, `site/story_vid_${Date.now()}_${storyVideoFile.name}`);
        await withTimeout(uploadBytes(storageRef, storyVideoFile), 60000);
        finalConfig.ourStory.video = await withTimeout(getDownloadURL(storageRef));
      }

      toast.loading("Saving configuration...", { id: "publish" });
      await withTimeout(setDoc(doc(db, "siteConfig", "global"), finalConfig));
      
      setConfig(finalConfig);
      setHeroImageFile(null);
      setHeroVideoFile(null);
      setStoryImageFile(null);
      setStoryVideoFile(null);
      toast.success("Site appearance updated successfully! Changes are live.", { id: "publish" });
    } catch (error: any) {
      console.error(error);
      toast.error(error?.message || "Failed to publish changes. Check your Firebase connection.", { id: "publish" });
    } finally {
      setSaving(false);
    }
  };

  const handleColorChange = (key: keyof typeof config.colors, value: string) => {
    setConfig(prev => ({ ...prev, colors: { ...prev.colors, [key]: value } }));
  };

  const handleSectionToggle = (key: keyof typeof config.sections) => {
    setConfig(prev => ({ ...prev, sections: { ...prev.sections, [key]: !prev.sections[key] } }));
  };

  if (loading) return <div className="animate-pulse">Loading Customizer...</div>;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-serif text-3xl mb-1">Appearance Customizer</h1>
          <p className="text-sm text-text/60">Customize the look and feel of your storefront. Changes reflect in real-time.</p>
        </div>
        <button 
          onClick={handlePublish} 
          disabled={saving}
          className="bg-primary text-text px-6 py-3 text-sm font-semibold uppercase tracking-widest flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          {saving ? "Publishing..." : <><Save className="w-4 h-4" /> Publish Changes</>}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Side: Navigation & Editor */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4">
          {/* Tabs */}
          <div className="bg-white border border-brand-rose/30 shadow-sm rounded-lg overflow-hidden flex flex-col">
            {[
              { id: "colors", label: "Brand Colors", icon: Palette },
              { id: "typography", label: "Typography", icon: Type },
              { id: "hero", label: "Hero Banner", icon: ImageIcon },
              { id: "categories", label: "Categories", icon: LayoutTemplate },
              { id: "story", label: "Our Story", icon: LayoutTemplate },
              { id: "sections", label: "Homepage Sections", icon: LayoutTemplate },
              { id: "announcement", label: "Announcement Bar", icon: Bell },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 px-6 py-4 text-sm font-medium border-l-4 transition-colors ${
                    activeTab === tab.id ? "bg-primary/10 border-primary text-primary" : "border-transparent text-text/70 hover:bg-gray-50"
                  }`}
                >
                  <Icon className="w-5 h-5" /> {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: Configuration Panels */}
        <div className="w-full lg:w-2/3 bg-white border border-brand-rose/30 shadow-sm rounded-lg p-6 lg:p-8 min-h-[500px]">
          
          {/* COLORS TAB */}
          {activeTab === "colors" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-serif border-b border-brand-rose/30 pb-4 mb-6">Brand Colors</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {Object.entries(config.colors).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-4 border border-gray-100 rounded bg-gray-50">
                    <div>
                      <p className="text-sm font-semibold capitalize mb-1">{key}</p>
                      <p className="text-xs text-text/50 font-mono">{value}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded border border-gray-200 shadow-inner" style={{ backgroundColor: value }} />
                      <input 
                        type="color" 
                        value={value} 
                        onChange={(e) => handleColorChange(key as any, e.target.value)}
                        className="w-8 h-8 cursor-pointer opacity-0 absolute" 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TYPOGRAPHY TAB */}
          {activeTab === "typography" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-serif border-b border-brand-rose/30 pb-4 mb-6">Typography Pairs</h2>
              <div className="space-y-4">
                {FONT_PAIRS.map((pair, idx) => {
                  const isActive = config.typography.heading === pair.heading && config.typography.body === pair.body;
                  return (
                    <div 
                      key={idx} 
                      onClick={() => setConfig(prev => ({ ...prev, typography: { heading: pair.heading, body: pair.body } }))}
                      className={`p-5 border rounded cursor-pointer transition-all ${isActive ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-gray-200 hover:border-primary/50"}`}
                    >
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-sm">{pair.name}</h3>
                        {isActive && <CheckCircle className="w-5 h-5 text-primary" />}
                      </div>
                      <div style={{ fontFamily: pair.heading }} className="text-2xl mb-2">Heading Font Preview</div>
                      <div style={{ fontFamily: pair.body }} className="text-sm text-text/70">Body font preview. The quick brown fox jumps over the lazy dog.</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* HERO BANNER TAB */}
          {activeTab === "hero" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-serif border-b border-brand-rose/30 pb-4 mb-6">Hero Banner Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase text-text/60 mb-2">Subheadline</label>
                  <input type="text" value={config.hero.subheadline} onChange={e => setConfig(prev => ({...prev, hero: {...prev.hero, subheadline: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-text/60 mb-2">Main Headline</label>
                  <input type="text" value={config.hero.headline} onChange={e => setConfig(prev => ({...prev, hero: {...prev.hero, headline: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary" />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-xs uppercase text-text/60 mb-2">Button Text</label>
                    <input type="text" value={config.hero.ctaText} onChange={e => setConfig(prev => ({...prev, hero: {...prev.hero, ctaText: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs uppercase text-text/60 mb-2">Button Link</label>
                    <input type="text" value={config.hero.ctaLink} onChange={e => setConfig(prev => ({...prev, hero: {...prev.hero, ctaLink: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                </div>
                
                <div className="pt-4 border-t border-text/10 mt-4">
                  <div className="flex items-center gap-6 mb-4">
                    <label className="block text-xs uppercase text-text/60 font-semibold">Background Media Type:</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="radio" name="mediaType" value="image" checked={config.hero.mediaType === 'image' || !config.hero.mediaType} onChange={() => setConfig(prev => ({...prev, hero: {...prev.hero, mediaType: 'image'}}))} className="accent-primary" /> Image
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="radio" name="mediaType" value="video" checked={config.hero.mediaType === 'video'} onChange={() => setConfig(prev => ({...prev, hero: {...prev.hero, mediaType: 'video'}}))} className="accent-primary" /> Video
                      </label>
                    </div>
                  </div>

                  {config.hero.mediaType === 'video' ? (
                    <div className="animate-fade-in">
                      <label className="block text-xs uppercase text-text/60 mb-2">Video MP4 URL or Upload</label>
                      <input type="text" value={config.hero.video || ""} onChange={e => setConfig(prev => ({...prev, hero: {...prev.hero, video: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary mb-2" placeholder="https://example.com/video.mp4" />
                      
                      <div className="relative border-2 border-dashed border-gray-300 rounded p-4 text-center cursor-pointer hover:bg-gray-50 transition-colors">
                        <p className="text-sm text-primary font-medium">{heroVideoFile ? heroVideoFile.name : "Click to select a video file to upload"}</p>
                        <input type="file" accept="video/mp4,video/webm" onChange={(e) => e.target.files && setHeroVideoFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>

                      <p className="text-xs text-text/50 mt-2">For best performance, upload a compressed .mp4 file under 10MB.</p>
                      
                      {(heroVideoFile || config.hero.video) && (
                        <div className="mt-4 relative aspect-video w-full border border-gray-300 rounded overflow-hidden bg-black">
                          <video src={heroVideoFile ? URL.createObjectURL(heroVideoFile) : config.hero.video} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="animate-fade-in">
                      <label className="block text-xs uppercase text-text/60 mb-2">Hero Background Image URL</label>
                      <input type="text" value={config.hero.image} onChange={e => setConfig(prev => ({...prev, hero: {...prev.hero, image: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary mb-4" placeholder="https://..." />
                      <div className="relative aspect-video w-full border border-gray-300 rounded bg-gray-50 flex flex-col items-center justify-center overflow-hidden group">
                        {(heroImageFile || config.hero.image) ? (
                          <>
                            <img src={heroImageFile ? URL.createObjectURL(heroImageFile) : config.hero.image} alt="Hero" className="w-full h-full object-cover opacity-80 group-hover:opacity-50 transition-opacity" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="bg-white px-4 py-2 text-sm font-medium rounded shadow cursor-pointer">Upload New File</span>
                            </div>
                          </>
                        ) : (
                          <div className="text-center p-6 cursor-pointer">
                            <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">Click to upload image</p>
                          </div>
                        )}
                        <input type="file" accept="image/*" onChange={(e) => e.target.files && setHeroImageFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>
                      <p className="text-xs text-text/50 mt-2">You can paste an image URL or upload a file.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CATEGORIES TAB */}
          {activeTab === "categories" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-serif border-b border-brand-rose/30 pb-4 mb-6">Featured Categories</h2>
              <p className="text-sm text-text/60 mb-6">Edit the images and links for the 4 featured categories on the homepage.</p>
              
              <div className="space-y-8">
                {config.featuredCategories?.map((cat, idx) => (
                  <div key={idx} className="p-4 border border-gray-200 rounded-lg bg-gray-50 flex flex-col md:flex-row gap-6">
                    <div className="w-full md:w-32 aspect-[3/4] relative rounded overflow-hidden bg-gray-200 shrink-0">
                      <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <label className="block text-xs uppercase text-text/60 mb-1">Name</label>
                          <input type="text" value={cat.name} onChange={e => {
                            const newCats = [...config.featuredCategories];
                            newCats[idx].name = e.target.value;
                            setConfig(prev => ({...prev, featuredCategories: newCats}));
                          }} className="w-full border border-text/20 p-2 text-sm focus:outline-none" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs uppercase text-text/60 mb-1">Link (e.g. /shop/kurtas)</label>
                          <input type="text" value={cat.href} onChange={e => {
                            const newCats = [...config.featuredCategories];
                            newCats[idx].href = e.target.value;
                            setConfig(prev => ({...prev, featuredCategories: newCats}));
                          }} className="w-full border border-text/20 p-2 text-sm focus:outline-none" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs uppercase text-text/60 mb-1">Image URL</label>
                        <input type="text" value={cat.image} onChange={e => {
                            const newCats = [...config.featuredCategories];
                            newCats[idx].image = e.target.value;
                            setConfig(prev => ({...prev, featuredCategories: newCats}));
                          }} className="w-full border border-text/20 p-2 text-sm focus:outline-none" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* OUR STORY TAB */}
          {activeTab === "story" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-serif border-b border-brand-rose/30 pb-4 mb-6">Our Story Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs uppercase text-text/60 mb-2">Headline</label>
                  <textarea rows={2} value={config.ourStory.headline} onChange={e => setConfig(prev => ({...prev, ourStory: {...prev.ourStory, headline: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary resize-none" />
                </div>
                <div>
                  <label className="block text-xs uppercase text-text/60 mb-2">Body Text</label>
                  <textarea rows={5} value={config.ourStory.text} onChange={e => setConfig(prev => ({...prev, ourStory: {...prev.ourStory, text: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary" />
                </div>
                <div className="pt-4 border-t border-text/10 mt-4">
                  <div className="flex items-center gap-6 mb-4">
                    <label className="block text-xs uppercase text-text/60 font-semibold">Story Media Type:</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="radio" name="storyMediaType" value="image" checked={config.ourStory.mediaType === 'image' || !config.ourStory.mediaType} onChange={() => setConfig(prev => ({...prev, ourStory: {...prev.ourStory, mediaType: 'image'}}))} className="accent-primary" /> Image
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="radio" name="storyMediaType" value="video" checked={config.ourStory.mediaType === 'video'} onChange={() => setConfig(prev => ({...prev, ourStory: {...prev.ourStory, mediaType: 'video'}}))} className="accent-primary" /> Video
                      </label>
                    </div>
                  </div>

                  {config.ourStory.mediaType === 'video' ? (
                    <div className="animate-fade-in">
                      <label className="block text-xs uppercase text-text/60 mb-2">Video MP4 URL or Upload</label>
                      <input type="text" value={config.ourStory.video || ""} onChange={e => setConfig(prev => ({...prev, ourStory: {...prev.ourStory, video: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary mb-2" placeholder="https://example.com/video.mp4" />
                      
                      <div className="relative border-2 border-dashed border-gray-300 rounded p-4 text-center cursor-pointer hover:bg-gray-50 transition-colors">
                        <p className="text-sm text-primary font-medium">{storyVideoFile ? storyVideoFile.name : "Click to select a video file to upload"}</p>
                        <input type="file" accept="video/mp4,video/webm" onChange={(e) => e.target.files && setStoryVideoFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>

                      {(storyVideoFile || config.ourStory.video) && (
                        <div className="mt-4 relative aspect-[4/5] max-w-sm mx-auto border border-gray-300 rounded overflow-hidden bg-black">
                          <video src={storyVideoFile ? URL.createObjectURL(storyVideoFile) : config.ourStory.video} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="animate-fade-in">
                      <label className="block text-xs uppercase text-text/60 mb-2">Story Image URL</label>
                      <input type="text" value={config.ourStory.image} onChange={e => setConfig(prev => ({...prev, ourStory: {...prev.ourStory, image: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary mb-4" placeholder="https://..." />
                      <div className="relative aspect-[4/5] max-w-sm mx-auto border border-gray-300 rounded bg-gray-50 flex flex-col items-center justify-center overflow-hidden group">
                        {(storyImageFile || config.ourStory.image) ? (
                          <>
                            <img src={storyImageFile ? URL.createObjectURL(storyImageFile) : config.ourStory.image} alt="Story" className="w-full h-full object-cover opacity-80 group-hover:opacity-50 transition-opacity" />
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="bg-white px-4 py-2 text-sm font-medium rounded shadow cursor-pointer">Upload New File</span>
                            </div>
                          </>
                        ) : (
                          <div className="text-center p-6">
                            <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">Click to upload image</p>
                          </div>
                        )}
                        <input type="file" accept="image/*" onChange={(e) => e.target.files && setStoryImageFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECTIONS TAB */}
          {activeTab === "sections" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-serif border-b border-brand-rose/30 pb-4 mb-6">Homepage Sections</h2>
              <p className="text-sm text-text/60 mb-6">Toggle which sections are visible on the public storefront homepage.</p>
              
              <div className="space-y-4">
                {[
                  { key: "categories", label: "Featured Categories", desc: "The grid showing Kurtas, Suits, etc." },
                  { key: "newArrivals", label: "New Arrivals", desc: "The horizontal scrolling product carousel." },
                  { key: "story", label: "Our Story", desc: "The brand editorial and text section." },
                  { key: "instagram", label: "Instagram Grid", desc: "The social media image gallery." }
                ].map((sec) => (
                  <div key={sec.key} className="flex items-center justify-between p-5 border border-gray-200 rounded">
                    <div>
                      <h3 className="font-semibold text-sm">{sec.label}</h3>
                      <p className="text-xs text-text/50">{sec.desc}</p>
                    </div>
                    <button 
                      onClick={() => handleSectionToggle(sec.key as keyof typeof config.sections)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.sections[sec.key as keyof typeof config.sections] ? "bg-primary" : "bg-gray-300"}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${config.sections[sec.key as keyof typeof config.sections] ? "translate-x-6" : "translate-x-1"}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ANNOUNCEMENT TAB */}
          {activeTab === "announcement" && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-serif border-b border-brand-rose/30 pb-4 mb-6">Announcement Bar</h2>
              
              <div className="flex items-center justify-between p-5 border border-gray-200 rounded mb-6">
                <div>
                  <h3 className="font-semibold text-sm">Show Announcement Bar</h3>
                  <p className="text-xs text-text/50">Display the top bar above the navigation.</p>
                </div>
                <button 
                  onClick={() => setConfig(prev => ({...prev, announcement: {...prev.announcement, show: !prev.announcement.show}}))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.announcement.show ? "bg-primary" : "bg-gray-300"}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${config.announcement.show ? "translate-x-6" : "translate-x-1"}`} />
                </button>
              </div>

              {config.announcement.show && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase text-text/60 mb-2">Announcement Text</label>
                    <input type="text" value={config.announcement.text} onChange={e => setConfig(prev => ({...prev, announcement: {...prev.announcement, text: e.target.value}}))} className="w-full border border-text/20 p-3 text-sm focus:outline-none focus:border-primary" />
                  </div>
                  <div className="flex gap-6 mt-4">
                    <div className="flex items-center gap-3">
                      <label className="text-xs uppercase text-text/60">Background</label>
                      <input type="color" value={config.announcement.bgColor} onChange={e => setConfig(prev => ({...prev, announcement: {...prev.announcement, bgColor: e.target.value}}))} className="w-8 h-8 p-0 border-0 rounded cursor-pointer" />
                    </div>
                    <div className="flex items-center gap-3">
                      <label className="text-xs uppercase text-text/60">Text Color</label>
                      <input type="color" value={config.announcement.textColor} onChange={e => setConfig(prev => ({...prev, announcement: {...prev.announcement, textColor: e.target.value}}))} className="w-8 h-8 p-0 border-0 rounded cursor-pointer" />
                    </div>
                  </div>

                  {/* Live Preview */}
                  <div className="mt-8">
                    <p className="text-xs uppercase text-text/60 mb-2">Live Preview</p>
                    <div 
                      className="w-full py-2 text-center text-xs sm:text-sm font-medium uppercase tracking-widest rounded"
                      style={{ backgroundColor: config.announcement.bgColor, color: config.announcement.textColor }}
                    >
                      {config.announcement.text}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}