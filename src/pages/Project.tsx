import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { ArrowLeft, FileText, MessageSquare, Loader2, Brain, Upload, Trash2, CheckCircle, AlertCircle, Clock, Settings, Mic, Key, Code, RefreshCw, Plug } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { ChatInterface } from '@/components/ChatInterface';
import { TrainingConfig } from '@/components/TrainingConfig';
import { VoiceAssistant } from '@/components/VoiceAssistant';
import { ApiKeysManager } from '@/components/ApiKeysManager';
import { ApiDocumentation } from '@/components/ApiDocumentation';
import { SuggestedQuestions } from '@/components/SuggestedQuestions';
import { McpServerInfo } from '@/components/McpServerInfo';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface DocumentItem {
  id: string;
  name: string;
  file_path: string;
  file_size: number;
  status: 'pending' | 'processing' | 'ready' | 'error';
  chunk_count: number;
  error_message: string | null;
  created_at: string;
}

interface Project {
  id: string;
  name: string;
  description: string | null;
}

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showSuggestionsFor, setShowSuggestionsFor] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user && id) {
      fetchProjectData();
    }
  }, [user, id]);

  // Poll for document status updates
  useEffect(() => {
    if (!user || !id) return;
    const processingDocs = documents.filter(d => d.status === 'processing' || d.status === 'pending');
    if (processingDocs.length === 0) return;

    const interval = setInterval(fetchProjectData, 5000);
    return () => clearInterval(interval);
  }, [documents, user, id]);

  const fetchProjectData = async () => {
    try {
      const [projectRes, docsRes] = await Promise.all([
        supabase.from('projects').select('*').eq('id', id).single(),
        supabase.from('documents').select('*').eq('project_id', id).order('created_at', { ascending: false }),
      ]);

      if (projectRes.error) throw projectRes.error;
      if (docsRes.error) throw docsRes.error;

      setProject(projectRes.data);

      // Check if any doc just became ready
      const prevDocs = documents;
      const newDocs = docsRes.data || [];
      newDocs.forEach((doc) => {
        const prev = prevDocs.find(d => d.id === doc.id);
        if (prev && prev.status !== 'ready' && doc.status === 'ready') {
          // Document just finished processing - offer to generate questions
          setShowSuggestionsFor(doc.id);
        }
      });

      setDocuments(newDocs);
    } catch (error: any) {
      toast.error('Error al cargar el proyecto');
      navigate('/dashboard');
    } finally {
      setLoadingData(false);
    }
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!user || !id) return;

    if (acceptedFiles.length === 0) {
      toast.error('Formato no soportado');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    // Tamaño máximo por archivo según el plan (la base de datos y el procesado también lo comprueban)
    const { data: usageStats } = await supabase.rpc('get_user_usage_stats', { user_uuid: user.id });
    const maxMb = Number((usageStats as any)?.limits?.max_file_size_mb ?? 5);
    let uploaded = 0;

    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i];
      if (maxMb !== -1 && file.size > maxMb * 1024 * 1024) {
        toast.error(`${file.name} supera el máximo de ${maxMb} MB de tu plan`);
        continue;
      }
      try {
        const filePath = `${user.id}/${id}/${Date.now()}_${file.name}`;
        const { error: uploadError } = await supabase.storage.from('documents').upload(filePath, file);
        if (uploadError) throw uploadError;

        const { data: docData, error: docError } = await supabase
          .from('documents')
          .insert({
            project_id: id,
            user_id: user.id,
            name: file.name,
            file_path: filePath,
            file_size: file.size,
            status: 'pending',
          })
          .select()
          .single();

        if (docError) {
          await supabase.storage.from('documents').remove([filePath]);
          throw docError;
        }
        uploaded++;

        const { error: processError } = await supabase.functions.invoke('process-document', {
          body: { documentId: docData.id },
        });

        if (processError) console.error('Error triggering processing:', processError);

        setUploadProgress(((i + 1) / acceptedFiles.length) * 100);
      } catch (error: any) {
        toast.error(error?.hint === 'file_too_large' && error?.message ? `${file.name}: ${error.message}` : `Error al subir ${file.name}`);
      }
    }

    if (uploaded > 0) toast.success(`${uploaded} documento(s) subido(s). Procesando...`);
    setUploading(false);
    fetchProjectData();
  }, [user, id]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt', '.log'],
      'text/markdown': ['.md', '.markdown', '.mdx'],
      'application/json': ['.json'],
      'application/x-ndjson': ['.jsonl', '.ndjson'],
      'text/csv': ['.csv'],
      'text/tab-separated-values': ['.tsv'],
      'text/html': ['.html', '.htm'],
      'application/xml': ['.xml'],
      'text/xml': ['.xml'],
      'application/x-yaml': ['.yaml', '.yml'],
      'text/x-rst': ['.rst'],
      'application/rtf': ['.rtf'],
      'application/toml': ['.toml'],
    },
    disabled: uploading,
  });

  const handleDeleteDocument = async (doc: DocumentItem) => {
    if (!confirm(`¿Eliminar "${doc.name}"?`)) return;

    try {
      await supabase.storage.from('documents').remove([doc.file_path]);
      const { error } = await supabase.from('documents').delete().eq('id', doc.id);
      if (error) throw error;
      toast.success('Documento eliminado');
      fetchProjectData();
    } catch (error: any) {
      toast.error('Error al eliminar documento');
    }
  };

  const handleReprocessDocument = async (doc: DocumentItem) => {
    try {
      toast.info(`Re-procesando "${doc.name}"...`);
      await supabase.from('documents').update({ status: 'processing' as any }).eq('id', doc.id);
      setDocuments(prev => prev.map(d => d.id === doc.id ? { ...d, status: 'processing' as const } : d));
      
      const { error } = await supabase.functions.invoke('process-document', {
        body: { documentId: doc.id },
      });

      if (error) throw error;
      fetchProjectData();
    } catch (error: any) {
      toast.error(`Error al re-procesar: ${error.message}`);
      fetchProjectData();
    }
  };

  const handleReprocessAll = async () => {
    const readyDocs = documents.filter(d => d.status === 'ready' || d.status === 'error');
    if (readyDocs.length === 0) {
      toast.info('No hay documentos para re-procesar');
      return;
    }
    if (!confirm(`¿Re-procesar ${readyDocs.length} documento(s)? Esto extraerá el texto nuevamente.`)) return;

    for (const doc of readyDocs) {
      await handleReprocessDocument(doc);
    }
  };

  const getStatusIcon = (status: DocumentItem['status']) => {
    switch (status) {
      case 'ready': return <CheckCircle className="h-4 w-4 text-success" />;
      case 'processing': return <Loader2 className="h-4 w-4 animate-spin text-warning" />;
      case 'error': return <AlertCircle className="h-4 w-4 text-destructive" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: DocumentItem['status']) => {
    const variants: Record<DocumentItem['status'], string> = {
      ready: 'bg-success/10 text-success border-success/20',
      processing: 'bg-warning/10 text-warning border-warning/20',
      error: 'bg-destructive/10 text-destructive border-destructive/20',
      pending: 'bg-muted text-muted-foreground border-border',
    };
    const labels: Record<DocumentItem['status'], string> = {
      ready: 'Listo',
      processing: 'Procesando',
      error: 'Error',
      pending: 'Pendiente',
    };
    return <Badge variant="outline" className={variants[status]}>{labels[status]}</Badge>;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const readyDocuments = documents.filter(d => d.status === 'ready');

  if (loading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <Brain className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-xl font-display font-bold">{project?.name}</h1>
              {project?.description && (
                <p className="text-sm text-muted-foreground">{project.description}</p>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="documents" className="space-y-6">
          <TabsList className="sticky top-[73px] z-40 grid w-full max-w-3xl grid-cols-6">
            <TabsTrigger value="documents" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Docs ({documents.length})</span>
            </TabsTrigger>
            <TabsTrigger value="training" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Entrena</span>
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Asistente</span>
            </TabsTrigger>
            <TabsTrigger value="api" className="flex items-center gap-2">
              <Key className="h-4 w-4" />
              <span className="hidden sm:inline">API</span>
            </TabsTrigger>
            <TabsTrigger value="docs" className="flex items-center gap-2">
              <Code className="h-4 w-4" />
              <span className="hidden sm:inline">Docs API</span>
            </TabsTrigger>
            <TabsTrigger value="mcp" className="flex items-center gap-2">
              <Plug className="h-4 w-4" />
              <span className="hidden sm:inline">MCP</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="documents" className="space-y-6 animate-fade-in">
            {/* Re-process all button */}
            {documents.length > 0 && (
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={handleReprocessAll} className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Re-procesar todos
                </Button>
              </div>
            )}

            {/* Upload zone */}
            <Card className="glass">
              <CardContent className="p-6">
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
                    isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <input {...getInputProps()} />
                  <Upload className="h-10 w-10 mx-auto mb-4 text-muted-foreground" />
                  {uploading ? (
                    <div className="space-y-2">
                      <p className="font-medium">Subiendo documentos...</p>
                      <Progress value={uploadProgress} className="max-w-xs mx-auto" />
                    </div>
                  ) : isDragActive ? (
                    <p className="font-medium text-primary">Suelta los archivos aquí</p>
                  ) : (
                    <>
                      <p className="font-medium mb-1">Arrastra tus documentos aquí</p>
                      <p className="text-sm text-muted-foreground">PDF, TXT, MD, JSON, CSV, HTML, XML, YAML y más</p>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Suggested questions prompt */}
            {showSuggestionsFor && (
              <SuggestedQuestions
                projectId={id!}
                documentId={showSuggestionsFor}
                onClose={() => setShowSuggestionsFor(null)}
                onSaved={() => fetchProjectData()}
              />
            )}

            {/* Documents list */}
            {documents.length === 0 ? (
              <Card className="glass">
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold mb-2">Sin documentos</h3>
                  <p className="text-muted-foreground">Sube tu primer PDF para comenzar</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {documents.map((doc, index) => (
                  <Card key={doc.id} className="glass animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                    <CardContent className="p-4 space-y-3 sm:space-y-0 sm:flex sm:items-center sm:justify-between">
                      <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <div className="mt-0.5 sm:mt-0">{getStatusIcon(doc.status)}</div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate max-w-[200px] sm:max-w-none">{doc.name}</p>
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground mt-1">
                            <span>{formatFileSize(doc.file_size)}</span>
                            {getStatusBadge(doc.status)}
                            {doc.status === 'ready' && <span>{doc.chunk_count} chunks</span>}
                            <span>{format(new Date(doc.created_at), 'dd MMM yyyy', { locale: es })}</span>
                          </div>
                          {doc.error_message && (
                            <p className="text-xs text-destructive mt-1 line-clamp-2">{doc.error_message}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 pl-7 sm:pl-0">
                        {(doc.status === 'ready' || doc.status === 'error') && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => handleReprocessDocument(doc)}
                            title="Re-procesar documento"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                        )}
                        {doc.status === 'ready' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-primary text-xs h-8"
                            onClick={() => setShowSuggestionsFor(doc.id)}
                          >
                            Q&A
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => handleDeleteDocument(doc)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="training" className="animate-fade-in">
            <TrainingConfig projectId={id!} onReprocessAll={handleReprocessAll} />
          </TabsContent>

          <TabsContent value="chat" className="animate-fade-in">
            {readyDocuments.length === 0 ? (
              <Card className="glass">
                <CardContent className="py-12 text-center">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold mb-2">Asistente no disponible</h3>
                  <p className="text-muted-foreground">Sube y procesa al menos un documento para usar el asistente</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    Chat de texto
                  </h3>
                  <ChatInterface projectId={id!} />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Mic className="h-5 w-5 text-primary" />
                    Asistente de voz
                  </h3>
                  <VoiceAssistant projectId={id!} />
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="api" className="animate-fade-in">
            <ApiKeysManager projectId={id!} />
          </TabsContent>

          <TabsContent value="docs" className="animate-fade-in">
            <ApiDocumentation projectId={id!} />
          </TabsContent>

          <TabsContent value="mcp" className="animate-fade-in">
            <McpServerInfo projectId={id!} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
