import { PublicShell } from '@/components/layout/PublicShell'
import { ChatInboxList } from '@/components/chat/ChatInboxList'
import { requireUser } from '@/lib/auth'
import { getConversationPreviews } from '@/features/chat/queries'

export default async function ChatInboxPage() {
  const { user } = await requireUser()
  const conversations = await getConversationPreviews()

  return (
    <PublicShell showTopBar={false}>
      <div className="mx-auto max-w-lg space-y-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Chat</h1>
          <p className="text-sm text-fg-muted">{user.email}</p>
        </div>
        <ChatInboxList conversations={conversations} />
      </div>
    </PublicShell>
  )
}
