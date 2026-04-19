import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fetchRemoteFeedbackForm, submitRemoteFeedbackResponse, type FeedbackResponsePayload } from "@/lib/api";
import { CheckCircle2, MessageSquareQuote, Star } from "lucide-react";
import { toast } from "sonner";

const ratingOptions = [1, 2, 3, 4, 5];

export default function FeedbackFormPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [formMeta, setFormMeta] = useState<Awaited<ReturnType<typeof fetchRemoteFeedbackForm>> | null>(null);
  const [values, setValues] = useState<FeedbackResponsePayload>({
    name: "",
    rating: 5,
    comment: "",
  });

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const data = await fetchRemoteFeedbackForm(slug);
        if (isMounted) {
          setFormMeta(data);
        }
      } catch (error) {
        if (isMounted) {
          toast.error(error instanceof Error ? error.message : "Не удалось открыть форму обратной связи.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      isMounted = false;
    };
  }, [slug]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!values.name.trim() || !values.comment.trim()) {
      toast.error("Заполните имя и комментарий.");
      return;
    }

    try {
      await submitRemoteFeedbackResponse(slug, values);
      setSubmitted(true);
      toast.success("Спасибо, обратная связь отправлена.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Не удалось отправить форму.");
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Card className="shadow-sm">
          <CardHeader className="space-y-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <MessageSquareQuote className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-xl">Форма обратной связи</CardTitle>
              <CardDescription>
                {loading
                  ? "Загружаем данные формы."
                  : formMeta?.title || "Индивидуальная форма обратной связи по сценарию."}
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {formMeta && (
              <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Сценарий</div>
                  <div className="mt-1 text-sm font-medium text-foreground">{formMeta.scenarioTitle || "Не указан"}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Площадка</div>
                  <div className="mt-1 text-sm font-medium text-foreground">{formMeta.cmd || "Не указана"}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Направление</div>
                  <div className="mt-1 text-sm font-medium text-foreground">{formMeta.direction || "Не указано"}</div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-muted-foreground">Ответов</div>
                  <div className="mt-1 text-sm font-medium text-foreground">{formMeta.responses}</div>
                </div>
              </div>
            )}

            {submitted ? (
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-6 text-emerald-950">
                <div className="flex items-center gap-2 text-base font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Ответ принят
                </div>
                <p className="mt-2 text-sm">
                  Спасибо за отзыв. Он сохранён и доступен в общей базе форм обратной связи для сценария.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="feedback-name">Ваше имя</Label>
                  <Input
                    id="feedback-name"
                    value={values.name}
                    onChange={(event) => setValues((prev) => ({ ...prev, name: event.target.value }))}
                    placeholder="Как к вам обращаться"
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Оценка</Label>
                  <div className="flex flex-wrap gap-2">
                    {ratingOptions.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setValues((prev) => ({ ...prev, rating: option }))}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                          values.rating === option
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground hover:bg-accent/10"
                        }`}
                      >
                        <Star className="h-4 w-4" />
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="feedback-comment">Комментарий</Label>
                  <Textarea
                    id="feedback-comment"
                    value={values.comment}
                    onChange={(event) => setValues((prev) => ({ ...prev, comment: event.target.value }))}
                    placeholder="Что было полезно, что стоит улучшить, какие темы добавить"
                    className="min-h-32"
                  />
                </div>

                <Button type="submit" className="h-11 w-full">
                  Отправить обратную связь
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
