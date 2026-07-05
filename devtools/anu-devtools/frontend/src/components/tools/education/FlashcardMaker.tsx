import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Plus, Trash2, FlipHorizontal } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const FlashcardMaker: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [cards, setCards] = useState<{ front: string; back: string }[]>([{ front: '', back: '' }]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [flipped, setFlipped] = useState<boolean>(false);

  const addCard = useCallback(() => {
    setCards([...cards, { front: '', back: '' }]);
  }, [cards]);

  const removeCard = useCallback((index: number) => {
    setCards(cards.filter((_, i) => i !== index));
    if (currentIndex >= cards.length - 1) setCurrentIndex(Math.max(0, cards.length - 2));
  }, [cards, currentIndex]);

  const updateCard = useCallback((index: number, field: 'front' | 'back', value: string) => {
    const newCards = [...cards];
    newCards[index][field] = value;
    setCards(newCards);
  }, [cards]);

  const flipCard = useCallback(() => {
    setFlipped(!flipped);
  }, [flipped]);

  const exportCards = useCallback(async () => {
    const validCards = cards.filter(c => c.front.trim() && c.back.trim());
    if (validCards.length === 0) {
      toast({ title: "Error", description: "No valid cards to export", variant: "destructive" });
      return;
    }
    const text = validCards.map((c, i) => `Card ${i + 1}:\nFront: ${c.front}\nBack: ${c.back}`).join('\n\n');
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${validCards.length} cards copied.` }); }
    catch (error) { reportError(error as Error, 'FlashcardMaker.export'); }
  }, [cards, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Flashcard Maker</h1><p className="text-sm text-muted-foreground">Create and study flashcards</p></div>
        <div className="flex gap-2"><Badge variant="outline">Educational</Badge><Badge variant="secondary">Flashcards</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between"><Label>Flashcards</Label><Button variant="outline" size="sm" onClick={addCard} className="gap-2"><Plus className="h-3 w-3" /> Add Card</Button></div>
          {cards.map((card, index) => (
            <Card key={index} className={currentIndex === index ? 'ring-2 ring-primary' : ''}>
              <CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>Card {index + 1}</span>
                {cards.length > 1 && <Button variant="outline" size="sm" onClick={() => removeCard(index)}><Trash2 className="h-4 w-4" /></Button>}
              </CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div><Label className="text-xs">Front</Label><Textarea value={card.front} onChange={(e) => updateCard(index, 'front', e.target.value)} onClick={() => setCurrentIndex(index)} placeholder="Question or term..." className="h-16 text-sm" /></div>
                <div><Label className="text-xs">Back</Label><Textarea value={card.back} onChange={(e) => updateCard(index, 'back', e.target.value)} onClick={() => setCurrentIndex(index)} placeholder="Answer or definition..." className="h-16 text-sm" /></div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="space-y-4">
          <Label>Preview Mode</Label>
          {cards[currentIndex]?.front || cards[currentIndex]?.back ? (
            <Card className="h-[300px] cursor-pointer" onClick={flipCard}>
              <CardContent className="h-[280px] flex items-center justify-center p-8">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-4">Card {currentIndex + 1} of {cards.length}</div>
                  <div className="text-xl">{flipped ? cards[currentIndex]?.back : cards[currentIndex]?.front}</div>
                  <div className="mt-4 text-xs text-muted-foreground flex items-center justify-center gap-2"><FlipHorizontal className="h-3 w-3" /> Click to flip</div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="h-[300px]"><CardContent className="h-[280px] flex items-center justify-center text-muted-foreground">Add a card to preview</CardContent></Card>
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0}>Previous</Button>
            <Button variant="outline" onClick={() => setCurrentIndex(Math.min(cards.length - 1, currentIndex + 1))} disabled={currentIndex === cards.length - 1}>Next</Button>
            <Button onClick={exportCards} className="flex-1 gap-2"><Copy className="h-4 w-4" /> Export All</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlashcardMaker;