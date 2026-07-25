import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Save, RefreshCw, PanelTop, Image as ImageIcon } from 'lucide-react';

const HeaderEditor = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [entryId, setEntryId] = useState<number | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    logo_url: '',
    secondary_logo_url: '',
    contact_button_text: 'Contact / Quote',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [secondaryLogoFile, setSecondaryLogoFile] = useState<File | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('header_content')
        .select('*')
        .order('id', { ascending: true })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setEntryId(data.id);
        setFormData({
          logo_url: data.logo_url || '',
          secondary_logo_url: data.secondary_logo_url || '',
          contact_button_text: data.contact_button_text || 'Contact / Quote',
        });
      } else {
        setEntryId(null);
        setFormData({
          logo_url: '/lovable-uploads/80ac017b-3e55-468b-9c72-9730b97cdcb0.png',
          secondary_logo_url: '/lovable-uploads/a2513c1d-2708-4143-a69b-fa65a1d4d1f2.png',
          contact_button_text: 'Contact / Quote',
        });
      }
      setLogoFile(null);
      setSecondaryLogoFile(null);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error fetching data', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalLogoUrl = formData.logo_url;
      let finalSecondaryLogoUrl = formData.secondary_logo_url;

      if (logoFile) {
        const fileExt = logoFile.name.split('.').pop();
        const fileName = `header-logo-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('hero-images')
          .upload(fileName, logoFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('hero-images').getPublicUrl(fileName);
        finalLogoUrl = publicUrl;
      }

      if (secondaryLogoFile) {
        const fileExt = secondaryLogoFile.name.split('.').pop();
        const fileName = `header-secondary-logo-${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('hero-images')
          .upload(fileName, secondaryLogoFile, { upsert: true });
        if (uploadError) throw uploadError;
        const { data: { publicUrl } } = supabase.storage.from('hero-images').getPublicUrl(fileName);
        finalSecondaryLogoUrl = publicUrl;
      }

      const payload = {
        ...(entryId ? { id: entryId } : {}),
        logo_url: finalLogoUrl,
        secondary_logo_url: finalSecondaryLogoUrl,
        contact_button_text: formData.contact_button_text,
        updated_at: new Date().toISOString(),
      };

      const { error } = entryId
        ? await supabase.from('header_content').update(payload).eq('id', entryId)
        : await supabase.from('header_content').insert(payload);

      if (error) throw error;

      toast({ title: 'Success', description: 'Header content updated successfully!' });
      fetchData();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Save failed', description: error.message });
    } finally {
      setSaving(false);
    }
  };

  const logoPreview = logoFile ? URL.createObjectURL(logoFile) : formData.logo_url;
  const secondaryLogoPreview = secondaryLogoFile ? URL.createObjectURL(secondaryLogoFile) : formData.secondary_logo_url;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle className="flex items-center gap-2"><PanelTop className="w-5 h-5 text-red-600" /> Edit Header Content</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Global — the site logo, secondary logo, and Contact/Quote button label shown in the top navigation on every page.
            </p>
          </div>
          <Button onClick={handleSave} disabled={loading || saving} className="bg-red-600 hover:bg-red-700 text-white">
            {saving ? <span className="flex items-center"><RefreshCw className="w-4 h-4 mr-2 animate-spin" /> Saving...</span> : <span className="flex items-center"><Save className="w-4 h-4 mr-2" /> Save Changes</span>}
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12"><RefreshCw className="w-8 h-8 animate-spin text-red-600" /></div>
          ) : (
            <form className="space-y-8">
              <div className="space-y-2">
                <Label>Contact / Quote Button Text</Label>
                <Input
                  name="contact_button_text"
                  value={formData.contact_button_text}
                  onChange={handleChange}
                  placeholder="Contact / Quote"
                />
              </div>

              <div className="space-y-4 pt-6 border-t border-slate-100">
                <Label className="text-lg font-semibold flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-gray-500" />
                  Main Logo
                </Label>
                <p className="text-sm text-slate-500 mb-2">The primary logo shown at the left of the top navigation.</p>
                <Input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} />
                {logoPreview && (
                  <div className="mt-4 p-6 border rounded-xl bg-slate-50 flex items-center justify-center h-32 shadow-inner">
                    <img src={logoPreview} alt="Logo Preview" className="max-h-full max-w-full object-contain" />
                  </div>
                )}
              </div>

              <div className="space-y-4 pt-6 border-t border-slate-100">
                <Label className="text-lg font-semibold flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-gray-500" />
                  Secondary Logo (1 Global Enterprises)
                </Label>
                <p className="text-sm text-slate-500 mb-2">Shown next to the main logo on wider screens, links to 1ge.sg.</p>
                <Input type="file" accept="image/*" onChange={(e) => setSecondaryLogoFile(e.target.files?.[0] || null)} />
                {secondaryLogoPreview && (
                  <div className="mt-4 p-6 border rounded-xl bg-slate-50 flex items-center justify-center h-32 shadow-inner">
                    <img src={secondaryLogoPreview} alt="Secondary Logo Preview" className="max-h-full max-w-full object-contain" />
                  </div>
                )}
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default HeaderEditor;
