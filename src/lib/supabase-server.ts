import { createPagesServerClient } from "@supabase/auth-helpers-nextjs";
import { GetServerSidePropsContext } from "next";

export function getServerClient(ctx: GetServerSidePropsContext) {
    return createPagesServerClient({ req: ctx.req, res: ctx.res });
}
