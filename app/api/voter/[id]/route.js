import { getVoter } from '../../../lib/data';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
    const { id } = await params;
    const voter = await getVoter(id);
    if (!voter) {
        return Response.json({ error: 'Voter not found' }, { status: 404 });
    }
    return Response.json(voter);
}
