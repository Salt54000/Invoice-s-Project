
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export type AccountingInvitationForAccess = {
  id: string
  email: string
  role: 'accountant'
  status: string
  created_at: string
  expires_at: string
}

type Props = {
  activeOrganizationId: string
}

export function useAccountingInvitationsForAccess({
  activeOrganizationId,
}: Props) {
  const [refreshKey, setRefreshKey] = useState(0)

  const [accountingInvitations, setAccountingInvitations] =
    useState<AccountingInvitationForAccess[]>([])

  const [isLoadingAccountingInvitations, setIsLoadingAccountingInvitations] =
    useState(false)

  const [accountingInvitationsError, setAccountingInvitationsError] =
    useState<string | null>(null)

  useEffect(() => {
    if (!supabase || !activeOrganizationId) {
      setAccountingInvitations([])
      setIsLoadingAccountingInvitations(false)
      setAccountingInvitationsError(null)
      return
    }

    let isMounted = true

    async function loadInvitations() {
      if (!supabase) return

      setIsLoadingAccountingInvitations(true)
      setAccountingInvitationsError(null)

      try {
        const { data, error } = await supabase.rpc(
          'get_accounting_invitations_for_access',
          { p_organization_id: activeOrganizationId }
        )

        if (error) throw error

        if (isMounted) {
          setAccountingInvitations(data ?? [])
        }
      } catch (error) {
        if (!isMounted) return

        console.error('Erreur invitations comptables :', error)
        setAccountingInvitations([])

        setAccountingInvitationsError(
          'Impossible de charger les invitations comptables.'
        )
      } finally {
        if (isMounted) {
          setIsLoadingAccountingInvitations(false)
        }
      }
    }

    void loadInvitations()

    return () => {
      isMounted = false
    }
  }, [activeOrganizationId, refreshKey])

  function refreshAccountingInvitations() {
    setRefreshKey((current) => current + 1)
  }

  return {
    accountingInvitations,
    isLoadingAccountingInvitations,
    accountingInvitationsError,
    refreshAccountingInvitations,
  }
}
