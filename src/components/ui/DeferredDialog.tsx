import React,{Suspense,useEffect,useState} from 'react';
import {Modal} from './Modal';
import {FeedbackState} from './FeedbackState';
type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  theme?: 'violet' | 'rose' | 'cyan' | 'emerald' | 'amber';
};

class ChunkBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode; resetKey: string | number },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prevProps: { resetKey: string | number }) {
    if (this.state.failed && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// Preserve local filters after the first visit; never mount a heavy tool before requested.
export function DeferredDialog({ open, onClose, title, children, theme = 'violet' }: Props) {
  const [visited, setVisited] = useState(open);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (open) setVisited(true);
  }, [open]);

  if (!visited && !open) return null;

  const resetKey = `${open ? 'open' : 'closed'}-${retryCount}`;

  return (
    <ChunkBoundary
      resetKey={resetKey}
      fallback={
        open ? (
          <Modal isOpen onClose={onClose} title={title} theme={theme}>
            <FeedbackState
              kind="error"
              title="Não foi possível carregar a ferramenta"
              detail="Tente carregar novamente. Se o problema persistir, feche a janela e recarregue a aplicação."
              onRetry={() => setRetryCount((n) => n + 1)}
              retryLabel="Tentar novamente"
            />
          </Modal>
        ) : null
      }
    >
      <Suspense
        fallback={
          open ? (
            <Modal isOpen onClose={onClose} title={title} theme={theme}>
              <FeedbackState kind="loading" title={'Carregando ' + title.toLowerCase()} skeleton />
            </Modal>
          ) : null
        }
      >
        {children}
      </Suspense>
    </ChunkBoundary>
  );
}

/** A chunk loaded inside an existing dialog, preserving the parent focus trap. */
export function DeferredContent({ title, children }: { title: string; children: React.ReactNode }) {
  const [retryCount, setRetryCount] = useState(0);

  return (
    <ChunkBoundary
      resetKey={retryCount}
      fallback={
        <FeedbackState
          kind="error"
          title="Não foi possível carregar o formulário"
          detail="Seu rascunho permanece local. Tente novamente ou recarregue a aplicação se o erro continuar."
          onRetry={() => setRetryCount((n) => n + 1)}
          retryLabel="Tentar novamente"
        />
      }
    >
      <Suspense fallback={<FeedbackState kind="loading" title={'Carregando ' + title.toLowerCase()} skeleton />}>
        {children}
      </Suspense>
    </ChunkBoundary>
  );
}

