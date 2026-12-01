
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export type OrganizationMember = {
  user_id: string
  email: string
  role: 'owner' | 'admin' | 'member'
  created_at: string
}

type UseOrganizationMembersProps = {
  activeOrganizationId: string
}

export function useOrganizationMembers({
  activeOrganizationId,
}: UseOrganizationMembersProps) {
  const [members, setMembers] = useState<OrganizationMember[]>([])
  const [isLoadingMembers, setIsLoadingMembers] = useState(false)
  const [membersError, setMembersError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!supabase || !activeOrganizationId) {
      setMembers([])
      setIsLoadingMembers(false)
      setMembersError(null)
      return
    }

    let isMounted = true

    async function loadMembers() {
      if (!supabase) return

      setIsLoadingMembers(true)
      setMembersError(null)

      try {
        const { data, error } = await supabase.rpc(
          'get_organization_members',
          { p_organization_id: activeOrganizationId }
        )

        if (error) throw error
        if (!isMounted) return

        setMembers((data ?? []) as OrganizationMember[])
      } catch (error) {
        if (!isMounted) return

        console.error('Erreur chargement membres :', error)
        setMembers([])
        setMembersError(
          'Impossible de charger les membres de cette entreprise.'
        )
      } finally {
        if (isMounted) setIsLoadingMembers(false)
      }
    }

    void loadMembers()

    return () => {
      isMounted = false
    }
  }, [activeOrganizationId, refreshKey])

  function refreshMembers() {
    setRefreshKey((current) => current + 1)
  }

  return {
    members,
    isLoadingMembers,
    membersError,
    refreshMembers,
  }
}
