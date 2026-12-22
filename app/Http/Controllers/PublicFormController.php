<?php

namespace App\Http\Controllers;

use App\Models\Organization;
use App\Models\OrganizationField;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PublicFormController extends Controller
{
    public function show(string $slug)
    {
        $organization = $this->find($slug);

        $data = $organization->only([
            'name', 'slug', 'logo_url', 'banner_badge', 'banner_title', 'banner_subtitle',
            'section_title', 'submit_label', 'success_message', 'theme_color', 'layout', 'fields',
        ]);
        
        $data['next_serial_number'] = $organization->submissions()->count() + 1;

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    public function submit(Request $request, string $slug)
    {
        $organization = $this->find($slug);

        // Sirf wahi fields validate/save honge jo condition ke hisaab se visible hain
        $visibleFields = $organization->fields->filter(function (OrganizationField $field) use ($request) {
            return ! $field->show_if_field || (string) $request->input($field->show_if_field) === $field->show_if_value;
        });

        $rules = [];
        $messages = [];
        $attributes = [];

        foreach ($visibleFields as $field) {
            $rules[$field->name] = $this->rulesFor($field);
            $attributes[$field->name] = $field->label;
            $messages[$field->name.'.regex'] = 'The :attribute must be a valid 10-digit mobile number.';

            if ($field->type === 'checkbox') {
                $rules[$field->name.'.*'] = ['string', Rule::in($field->options ?? [])];
                $attributes[$field->name.'.*'] = $field->label;
            }
        }

        $validated = $request->validate($rules, $messages, $attributes);

        $data = [];
        foreach ($visibleFields as $field) {
            $data[$field->name] = $validated[$field->name] ?? null;
        }

        $submission = $organization->submissions()->create(['data' => $data]);

        // Email sending temporarily disabled as requested
        // if (!empty($data['email'])) {
        //     \Illuminate\Support\Facades\Mail::to($data['email'])->send(new \App\Mail\ThankYouForRegistration($submission));
        // }

        return response()->json([
            'success' => true,
            'message' => $organization->success_message ?: 'Registration successful!',
        ], 201);
    }

    /**
     * Active form slug se. Client ke custom domain par sirf usi organization ka form milta hai.
     */
    private function find(string $slug): Organization
    {
        return Organization::where('slug', $slug)
            ->where('is_active', true)
            ->when(Organization::tenant(), fn ($q, $tenant) => $q->whereKey($tenant->id))
            ->with('fields')
            ->firstOrFail();
    }

    private function rulesFor(OrganizationField $field): array
    {
        $rules = [$field->is_required ? 'required' : 'nullable'];

        switch ($field->type) {
            case 'email':
                $rules[] = 'email';
                break;
            case 'tel':
                $rules[] = 'regex:/^[6-9][0-9]{9}$/';
                break;
            case 'number':
                $rules[] = 'numeric';
                break;
            case 'date':
                $rules[] = 'date';
                break;
            case 'select':
            case 'radio':
                $rules[] = Rule::in($field->options ?? []);
                break;
            case 'checkbox':
                $rules[] = 'array';
                break;
        }

        if (! in_array($field->type, ['number', 'date', 'checkbox', 'select', 'radio'])) {
            $rules[] = 'string';
            if ($field->min_length) {
                $rules[] = 'min:'.$field->min_length;
            }
            $rules[] = 'max:'.($field->max_length ?: 1000);
        }

        return $rules;
    }
}
