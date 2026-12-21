CREATE OR REPLACE FUNCTION public.insert_public_group(
	p_group_id uuid,
	p_name text,
	p_currency_code character,
	p_access_mode public.group_access_mode,
	p_creator_member_id uuid,
	p_creator_name text,
	p_other_names text[],
	p_auth_user_id uuid
)
RETURNS void
LANGUAGE sql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
INSERT INTO public.groups (id, name, currency_code, access_mode, creator_member_id)
VALUES (p_group_id, p_name, p_currency_code, p_access_mode, p_creator_member_id);

INSERT INTO public.group_members (id, group_id, name)
VALUES (p_creator_member_id, p_group_id, p_creator_name);

INSERT INTO public.group_members (group_id, name)
SELECT p_group_id, n FROM unnest(p_other_names) AS n;

INSERT INTO public.group_access_grants (group_id, auth_user_id)
VALUES (p_group_id, p_auth_user_id);

INSERT INTO public.group_member_identities (group_id, group_member_id, auth_user_id)
VALUES (p_group_id, p_creator_member_id, p_auth_user_id);
$$;

REVOKE ALL ON FUNCTION public.insert_public_group(uuid, text, character, public.group_access_mode, uuid, text, text[], uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.insert_public_group(uuid, text, character, public.group_access_mode, uuid, text, text[], uuid) TO anon, authenticated;
