import { fail, type RequestEvent } from '@sveltejs/kit';
import { localToday } from '#shared/lib/date';
import { saveWeighIn } from '#entities/weigh-in/server';
import { validateWeighIn } from '../model/validate';

/** Form action: appends a weigh-in to `weights.csv`. */
export async function logWeighIn({ request }: RequestEvent) {
	const form = await request.formData();
	const result = validateWeighIn(form, localToday());
	if (!result.ok) return fail(400, { weighIn: { errors: result.errors } });
	await saveWeighIn(result.value);
	return { weighIn: { saved: result.value.date } };
}
