# ExamHub assistant

The floating widget and the assistant page both use `POST /api/assistant/chat`.
The endpoint returns an answer, reference links and a mode of `model` or
`reference`. The reference mode uses the existing exam guidance and directory.
It cannot confirm live deadlines or current eligibility.

To enable a language model, configure these server-side environment variables
in the website hosting project.

| Variable | Value |
| --- | --- |
| `EXAM_ASSISTANT_MODEL_URL` | OpenAI-compatible API base URL, including its version path if required |
| `EXAM_ASSISTANT_MODEL_ID` | Model identifier supplied by the provider |
| `EXAM_ASSISTANT_MODEL_KEY` | Provider API key, stored as a secret |

The server calls the base URL's `/chat/completions` endpoint with the question
and available reference notes. Configure a provider appropriate for the data
you expect users to enter. Redeploy after changing environment variables.
If the model is unconfigured or unavailable, the endpoint returns the existing
reference response. Links are supplied by the reference layer.
