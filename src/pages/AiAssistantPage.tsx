import React, { useState } from 'react';
import { AlertTriangle, Bot, Send, User } from 'lucide-react';
import { AppHeader } from '@/components/common/AppHeader';
import { SpeakButton } from '@/components/common/SpeakButton';
import { SubPageHeader } from '@/components/common/SubPageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useCareSync } from '@/contexts/CareSyncContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { askCareSyncAssistant } from '@/services/aiAssistantService';
import { ChatMessage } from '@/types/caresync';

export const AiAssistantPage: React.FC = () => {
  const { state, appendChatMessage } = useCareSync();
  const { language, t } = useLanguage();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const suggestions = [
    t('ai.suggest1'),
    t('ai.suggest2'),
    t('ai.suggest3'),
    t('ai.suggest4'),
  ];

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `chat-u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
      language,
    };
    appendChatMessage(userMsg);
    if (!promptText) setInput('');
    setLoading(true);

    try {
      const replyText = await askCareSyncAssistant(text, language);
      const botMsg: ChatMessage = {
        id: `chat-a-${Date.now() + 1}`,
        sender: 'assistant',
        text: replyText,
        timestamp: new Date().toISOString(),
        language,
      };
      appendChatMessage(botMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6">
        <SubPageHeader title={t('ai.title')} subtitle={t('ai.subtitle')} speakId="ai-header" />

        {/* Safety Disclaimer */}
        <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 text-amber-950">
          <AlertTriangle className="h-7 w-7 shrink-0 text-amber-700 mt-0.5" />
          <p className="cs-body font-semibold">{t('ai.disclaimer')}</p>
        </div>

        {/* Suggested Questions */}
        <div className="space-y-2.5">
          <p className="cs-body font-bold text-[#0F172A]">{t('ai.suggestedTitle')}</p>
          <div className="flex flex-wrap gap-2.5">
            {suggestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="min-h-[52px] rounded-2xl border-2 border-[#0F766E]/35 bg-white px-4 py-2 text-left cs-body font-semibold text-[#0F766E] shadow-sm transition hover:bg-[#CCFBF1] cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Thread */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
              {/* Welcome Bubble */}
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F766E] text-white">
                  <Bot className="h-7 w-7" />
                </div>
                <div className="flex-1 rounded-2xl rounded-tl-none border-2 border-[#CCFBF1] bg-[#CCFBF1]/45 p-4 space-y-2">
                  <p className="cs-body font-medium text-[#0F172A]">{t('ai.welcomeMsg')}</p>
                  <SpeakButton id="ai-welcome-msg" text={t('ai.welcomeMsg')} />
                </div>
              </div>

              {state.chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    msg.sender === 'user' ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                      msg.sender === 'user'
                        ? 'bg-[#E0F2FE] text-[#0369A1]'
                        : 'bg-[#0F766E] text-white'
                    }`}
                  >
                    {msg.sender === 'user' ? (
                      <User className="h-7 w-7" />
                    ) : (
                      <Bot className="h-7 w-7" />
                    )}
                  </div>

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 space-y-2 ${
                      msg.sender === 'user'
                        ? 'rounded-tr-none border-2 border-[#7DD3FC] bg-[#E0F2FE]'
                        : 'rounded-tl-none border-2 border-[#CCFBF1] bg-[#CCFBF1]/45'
                    }`}
                  >
                    <p className="cs-body font-medium text-[#0F172A]">{msg.text}</p>
                    {msg.sender === 'assistant' && (
                      <SpeakButton id={`ai-msg-${msg.id}`} text={msg.text} />
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="cs-body font-semibold text-slate-600">{t('common.loading')}</div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('ai.inputPlaceholder')}
                aria-label={t('ai.inputPlaceholder')}
                className="flex-1"
              />
              <Button type="submit" size="lg" disabled={loading || !input.trim()}>
                <Send className="h-6 w-6" />
                <span>{t('ai.send')}</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
