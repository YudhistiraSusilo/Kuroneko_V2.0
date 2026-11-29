import { useRef, useState } from 'react';
import { api } from '../utils/api.js';
import { useLanguage } from './LanguageContext.jsx';

const quickPrompts = ['Cozy and comforting', 'Light and refreshing', 'A little treat'];

export default function AIRecommendationWidget({ menu, onAddToCart }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [position, setPosition] = useState(null);
  const [messages, setMessages] = useState([]);
  const [addedIds, setAddedIds] = useState([]);
  const drag = useRef(null);

  function startDrag(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, left: rect.left, top: rect.top, moved: false };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function moveDrag(event) {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - drag.current.startX;
    const deltaY = event.clientY - drag.current.startY;
    if (Math.abs(deltaX) + Math.abs(deltaY) > 6) drag.current.moved = true;
    if (!drag.current.moved) return;
    setPosition({
      left: Math.max(8, Math.min(window.innerWidth - 60, drag.current.left + deltaX)),
      top: Math.max(8, Math.min(window.innerHeight - 60, drag.current.top + deltaY)),
    });
  }

  function endDrag(event) {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    const wasDragged = drag.current.moved;
    drag.current = null;
    if (!wasDragged) setOpen((current) => !current);
  }

  async function sendMessage(value = draft) {
    const message = value.trim();
    if (!message || sending) return;
    setMessages((current) => [...current, { id: `${Date.now()}-user`, role: 'user', text: message }]);
    setDraft('');
    setSending(true);
    try {
      const result = await api.post('/api/ai/recommendations', { message });
      setMessages((current) => [...current, {
        id: `${Date.now()}-assistant`, role: 'assistant', text: result.message, recommendations: result.recommendations || [],
      }]);
    } catch (error) {
      setMessages((current) => [...current, {
        id: `${Date.now()}-error`, role: 'assistant', text: error.message || t('Suggestions are unavailable right now. Please try again.'),
      }]);
    } finally {
      setSending(false);
    }
  }

  function addDish(dish) {
    if (!menu.some((item) => String(item.id) === String(dish.id) && item.available)) return;
    onAddToCart(dish.id);
    setAddedIds((current) => [...current, String(dish.id)]);
  }

  const panelLeft = Math.max(12, Math.min(position?.left ?? 24, window.innerWidth - 372));
  const panelTop = position ? Math.max(12, position.top - 462) : undefined;

  return (
    <div className="ai-recommendation-widget">
      {open && <section
        className="ai-chat-panel"
        aria-label={t("Kuro's suggestions")}
        style={{ left: `${panelLeft}px`, ...(position ? { top: `${panelTop}px` } : {}) }}
      >
        <header className="ai-chat-header">
          <div><span className="ai-chat-mark" aria-hidden="true">猫</span><div><strong>{t("Kuro's suggestions")}</strong><small>{t('AI menu suggestions')}</small></div></div>
          <button type="button" className="ai-chat-close" aria-label={t('Close recommendations')} onClick={() => setOpen(false)}>×</button>
        </header>
        <div className="ai-chat-messages" role="log" aria-live="polite">
          {!messages.length && <div className="ai-chat-welcome">
            <p>{t('Tell Kuro what kind of mood or meal you want.')}</p>
            <div className="ai-chat-prompts">{quickPrompts.map((prompt) => <button type="button" key={prompt} onClick={() => sendMessage(t(prompt))}>{t(prompt)}</button>)}</div>
          </div>}
          {messages.map((message) => <article className={`ai-chat-message ai-chat-message-${message.role}`} key={message.id}>
            <p>{message.text}</p>
            {message.recommendations?.length > 0 && <div className="ai-chat-recommendations">
              {message.recommendations.map((dish) => {
                const availableDish = menu.find((item) => String(item.id) === String(dish.id) && item.available);
                if (!availableDish) return null;
                const added = addedIds.includes(String(dish.id));
                return <div className="ai-chat-dish" key={dish.id}>
                  {availableDish.picture && <img src={availableDish.picture} alt="" />}
                  <div className="ai-chat-dish-copy"><strong>{availableDish.name}</strong><span>{dish.reason}</span><b>{new Intl.NumberFormat('id-ID').format(availableDish.price)} IDR</b></div>
                  <button type="button" disabled={added} onClick={() => addDish(availableDish)}>{t(added ? 'Added to cart' : 'Add to cart')}</button>
                </div>;
              })}
            </div>}
          </article>)}
          {sending && <div className="ai-chat-thinking" role="status">{t('Thinking…')} <span aria-hidden="true">✦</span></div>}
        </div>
        <form className="ai-chat-form" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
          <label className="visually-hidden" htmlFor="ai-chat-input">{t('Describe the mood or meal you want')}</label>
          <input id="ai-chat-input" maxLength={500} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t('Try cozy, light, or comforting…')} />
          <button type="submit" disabled={!draft.trim() || sending} aria-label={t('Send')}>➤</button>
        </form>
        <p className="ai-chat-privacy">{t('Your message is sent for suggestions and is not saved.')}</p>
      </section>}
      <button
        type="button"
        className={`ai-chat-fab${position ? ' ai-chat-fab-moved' : ''}`}
        style={position ? { left: `${position.left}px`, top: `${position.top}px`, bottom: 'auto' } : undefined}
        aria-label={t(open ? "Close Kuro's suggestions" : "Ask Kuro for dish suggestions")}
        aria-expanded={open}
        title={t('Drag to move. Click to ask Kuro.')}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setOpen((current) => !current); } }}
      ><span aria-hidden="true">猫</span></button>
    </div>
  );
}
