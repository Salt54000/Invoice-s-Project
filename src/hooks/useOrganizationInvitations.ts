
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export type OrganizationInvitation = {
  id: string
  email: string
  role: 'admin' | 'member'
  status: 'pending' | 'expired'
  created_at: string
  expires_at: string
}

type UseOrganizationInvitationsProps = {
  activeOrganizationId: string
}

export function useOrganizationInvitations({
  activeOrganizationId,
}: UseOrganizationInvitationsProps) {
  const [invitations, setInvitations] = useState<OrganizationInvitation[]>([])
  const [isLoadingInvitations, setIsLoadingInvitations] = useState(false)
  const [invitationsError, setInvitationsError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!supabase || !activeOrganizationId) {
      setInvitations([])
      setIsLoadingInvitations(false)
      setInvitationsError(null)
      return
    }

    let isMounted = true

    async function loadInvitations() {
      if (!supabase) return

      setIsLoadingInvitations(true)
      setInvitationsError(null)

      try {
        const { data, error } = await supabase.rpc(
          'get_organization_invitations',
          { p_organization_id: activeOrganizationId }
        )

        if (error) throw error

        if (isMounted) {
          setInvitations((data ?? []) as OrganizationInvitation[])
        }
      } catch (error) {
        if (!isMounted) return

        console.error('Erreur chargement invitations :', error)
        setInvitations([])
        setInvitationsError(
          'Impossible de charger les invitations.'
        )
      } finally {
        if (isMounted) setIsLoadingInvitations(false)
      }
    }

    void loadInvitations()

    return () => {
      isMounted = false
    }
  }, [activeOrganizationId, refreshKey])

  function refreshInvitations() {
    setRefreshKey((current) => current + 1)
  }

  return {
    invitations,
    isLoadingInvitations,
    invitationsError,
    refreshInvitations,
  }
}
