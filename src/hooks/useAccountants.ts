
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export type Accountant = {
  accountant_user_id: string
  accountant_email: string
  joined_at: string
}

type UseAccountantsProps = {
  activeOrganizationId: string
}

export function useAccountants({
  activeOrganizationId,
}: UseAccountantsProps) {
  const [accountants, setAccountants] = useState<Accountant[]>([])
  const [isLoadingAccountants, setIsLoadingAccountants] = useState(false)
  const [accountantsError, setAccountantsError] = useState<string | null>(null)
  const [isRevokingAccountant, setIsRevokingAccountant] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!supabase || !activeOrganizationId) {
      setAccountants([])
      setIsLoadingAccountants(false)
      setAccountantsError(null)
      return
    }

    let isMounted = true

    async function loadAccountants() {
      if (!supabase) return

      setIsLoadingAccountants(true)
      setAccountantsError(null)

      try {
        const { data, error } = await supabase.rpc(
          'get_organization_accountants',
          { p_organization_id: activeOrganizationId }
        )

        if (error) throw error
        if (!isMounted) return

        setAccountants((data ?? []) as Accountant[])
      } catch (error) {
        if (!isMounted) return

        console.error('Erreur chargement comptables :', error)
        setAccountants([])
        setAccountantsError(
          'Impossible de charger les comptables de cette entreprise.'
        )
      } finally {
        if (isMounted) setIsLoadingAccountants(false)
      }
    }

    void loadAccountants()

    return () => {
      isMounted = false
    }
  }, [activeOrganizationId, refreshKey])

  function refreshAccountants() {
    setRefreshKey((current) => current + 1)
  }

  async function revokeAccountant(accountantUserId: string): Promise<boolean> {
    if (!supabase || !activeOrganizationId) return false

    setIsRevokingAccountant(accountantUserId)
    setAccountantsError(null)

    try {
      const { data, error } = await supabase.rpc(
        'revoke_accounting_access',
        {
          p_organization_id: activeOrganizationId,
          p_accountant_user_id: accountantUserId,
        }
      )

      if (error) throw error

      if (data !== 'revoked') {
        const messages: Record<string, string> = {
          unauthorized: 'Tu n’es pas autorisé à révoquer cet accès.',
          unauthenticated: 'Tu dois être connecté.',
          not_found: 'Ce comptable ne possède plus d’accès à cette entreprise.',
        }

        throw new Error(
          messages[String(data)] ?? 'La révocation a échoué.'
        )
      }

      refreshAccountants()
      return true
    } catch (error) {
      console.error('Erreur révocation comptable :', error)
      setAccountantsError(
        error instanceof Error
          ? error.message
          : 'Impossible de révoquer cet accès.'
      )
      return false
    } finally {
      setIsRevokingAccountant(null)
    }
  }

  return {
    accountants,
    isLoadingAccountants,
    accountantsError,
    refreshAccountants,
    revokeAccountant,
    isRevokingAccountant,
  }
}
